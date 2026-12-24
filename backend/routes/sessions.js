const router = require('express').Router();
const { ClassSession } = require('../models/Attendance');
const auth = require('../middleware/auth');

// Only these fields can be set from a request
const FIELDS = ['subject_id', 'session_date', 'start_time', 'end_time', 'topic_covered', 'session_type', 'room_no'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => typeof body?.[f] === 'string').map((f) => [f, body[f]]));

// GET all sessions (optionally filter by subject or staff)
router.get('/', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.subject_id) filter.subject_id = req.query.subject_id;
    if (req.query.staff_id)   filter.staff_id   = req.query.staff_id;
    if (req.query.date)       filter.session_date = new Date(req.query.date);

    const sessions = await ClassSession.find(filter)
      .populate('subject_id', 'name code')
      .populate('staff_id', 'full_name employee_id')
      .sort({ session_date: -1 });

    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET single session
router.get('/:id', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const session = await ClassSession.findById(req.params.id)
      .populate('subject_id')
      .populate('staff_id', 'full_name');
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// POST create session
router.post('/', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const session = new ClassSession({ ...pick(req.body), staff_id: req.user.id });
    await session.save();
    res.status(201).json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update session
router.put('/:id', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === 'faculty') filter.staff_id = req.user.id;
    const session = await ClassSession.findOneAndUpdate(filter, pick(req.body), { returnDocument: 'after', runValidators: true });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
