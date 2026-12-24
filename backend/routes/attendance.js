const router = require('express').Router();
const { AttendanceRecord, AttendanceSummary, ClassSession } = require('../models/Attendance');
const auth    = require('../middleware/auth');

// Helper: recalculate summary for a student+subject
async function updateSummary(student_id, subject_id, semester) {
  const records = await AttendanceRecord.find({ student_id }).populate({
    path: 'session_id',
    match: { subject_id, status: 'completed' },
  });

  const valid = records.filter((r) => r.session_id);
  const total   = valid.length;
  const present = valid.filter((r) => r.status === 'present').length;
  const late    = valid.filter((r) => r.status === 'late').length;
  const absent  = total - present - late;
  const pct     = total > 0 ? (((present + late) / total) * 100).toFixed(2) : 0;

  await AttendanceSummary.findOneAndUpdate(
    { student_id, subject_id },
    { total_sessions: total, present_count: present, absent_count: absent, late_count: late,
      attendance_percentage: pct, semester, last_updated: new Date() },
    { upsert: true, returnDocument: 'after' }
  );
}

// POST mark attendance for a whole session at once
// Body: { session_id, records: [{ student_id, status, remarks }] }
router.post('/mark', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const { session_id, records } = req.body;
    if (typeof session_id !== 'string' || !Array.isArray(records) || !records.length)
      return res.status(400).json({ message: 'session_id and records[] required' });
    // bulkWrite skips the model's checks, so check the status here
    if (!records.every((r) => typeof r?.student_id === 'string' && ['present', 'absent', 'late'].includes(r.status)))
      return res.status(400).json({ message: 'Each record needs a student and a status' });

    const session = await ClassSession.findById(session_id).populate('subject_id');
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (req.user.role === 'faculty' && String(session.staff_id) !== req.user.id)
      return res.status(403).json({ message: 'This session belongs to another teacher' });

    const bulkOps = records.map(({ student_id, status, remarks }) => ({
      updateOne: {
        filter: { session_id, student_id },
        update: { $set: { status, remarks, marked_by: req.user.id, marked_at: new Date() } },
        upsert: true,
      },
    }));

    await AttendanceRecord.bulkWrite(bulkOps);

    // Mark session as completed
    session.status = 'completed';
    await session.save();

    // Update summaries asynchronously for each student
    await Promise.all(
      records.map(({ student_id }) =>
        updateSummary(student_id, session.subject_id._id, session.subject_id.semester)
      )
    );

    res.json({ message: `Attendance marked for ${records.length} students` });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET the logged-in student's own records, newest first
router.get('/my', auth('student'), async (req, res) => {
  try {
    const records = await AttendanceRecord.find({ student_id: req.user.id })
      .select('status remarks session_id')
      .populate({ path: 'session_id', select: 'session_date start_time end_time subject_id', populate: { path: 'subject_id', select: 'name code' } });
    res.json(records
      .filter((r) => r.session_id)
      .sort((a, b) => b.session_id.session_date - a.session_id.session_date));
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET attendance for a session
router.get('/session/:session_id', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const records = await AttendanceRecord.find({ session_id: req.params.session_id })
      .populate('student_id', 'full_name enrollment_no');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET attendance summary for a student
router.get('/summary/:student_id', auth(), async (req, res) => {
  try {
    if (req.user.role === 'student' && req.user.id !== req.params.student_id)
      return res.status(403).json({ message: 'You can only see your own details' });
    const summaries = await AttendanceSummary.find({ student_id: req.params.student_id })
      .populate('subject_id', 'name code');
    res.json(summaries);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET students eligible to sit exams (attendance >= threshold)
router.get('/eligible/:subject_id', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const threshold = parseFloat(req.query.threshold) || 75;
    const summaries = await AttendanceSummary.find({
      subject_id: req.params.subject_id,
      attendance_percentage: { $gte: threshold },
    }).populate('student_id', 'full_name enrollment_no');
    res.json(summaries);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
