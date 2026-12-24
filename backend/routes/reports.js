const router = require('express').Router();
const { AttendanceSummary, AttendanceRecord, ClassSession } = require('../models/Attendance');
const Student = require('../models/Student');
const auth    = require('../middleware/auth');

// GET overall department-level report
router.get('/department/:dept_id', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const students = await Student.find({ department_id: req.params.dept_id }).select('_id full_name enrollment_no');
    const studentIds = students.map((s) => s._id);

    const summaries = await AttendanceSummary.find({ student_id: { $in: studentIds } })
      .populate('student_id', 'full_name enrollment_no')
      .populate('subject_id', 'name code');

    res.json(summaries);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET low attendance report (below threshold)
router.get('/low-attendance', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const threshold = parseFloat(req.query.threshold) || 75;
    const results = await AttendanceSummary.find({ attendance_percentage: { $lt: threshold } })
      .populate('student_id', 'full_name enrollment_no email phone')
      .populate('subject_id', 'name code')
      .sort({ attendance_percentage: 1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET attendance stats for a specific subject
router.get('/subject/:subject_id', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const summaries = await AttendanceSummary.find({ subject_id: req.params.subject_id })
      .populate('student_id', 'full_name enrollment_no');

    const total    = summaries.length;
    const above75  = summaries.filter((s) => s.attendance_percentage >= 75).length;
    const below75  = total - above75;
    const avgPct   = total > 0
      ? (summaries.reduce((acc, s) => acc + s.attendance_percentage, 0) / total).toFixed(2)
      : 0;

    res.json({ total_students: total, above_75: above75, below_75: below75, avg_attendance: avgPct, details: summaries });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
