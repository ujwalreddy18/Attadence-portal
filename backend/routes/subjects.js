const router = require('express').Router();
const { Department, Program, Subject } = require('../models/Academic');
const auth = require('../middleware/auth');

// --- Departments ---
router.get('/departments', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try { res.json(await Department.find()); }
  catch (err) { res.status(500).json({ message: 'Something went wrong' }); }
});

router.post('/departments', auth('admin'), async (req, res) => {
  try {
    const dept = new Department(req.body);
    await dept.save();
    res.status(201).json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// --- Programs ---
router.get('/programs', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    res.json(await Program.find().populate('department_id', 'name code'));
  } catch (err) { res.status(500).json({ message: 'Something went wrong' }); }
});

router.post('/programs', auth('admin'), async (req, res) => {
  try {
    const program = new Program(req.body);
    await program.save();
    res.status(201).json(program);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// --- Subjects ---
router.get('/', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.program_id) filter.program_id = req.query.program_id;
    if (req.query.semester)   filter.semester   = req.query.semester;
    res.json(await Subject.find(filter).populate('program_id', 'name code'));
  } catch (err) { res.status(500).json({ message: 'Something went wrong' }); }
});

router.post('/', auth('admin'), async (req, res) => {
  try {
    const subject = new Subject(req.body);
    await subject.save();
    res.status(201).json(subject);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
