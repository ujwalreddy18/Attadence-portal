const router  = require('express').Router();
const Student = require('../models/Student');
const auth    = require('../middleware/auth');

// GET all students
router.get('/', auth('faculty', 'hod', 'admin'), async (req, res) => {
  try {
    const students = await Student.find()
      .select('-password')
      .populate('department_id', 'name code')
      .populate('program_id', 'name code');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET single student
router.get('/:id', auth(), async (req, res) => {
  try {
    if (req.user.role === 'student' && req.user.id !== req.params.id)
      return res.status(403).json({ message: 'You can only see your own details' });
    const student = await Student.findById(req.params.id)
      .select('-password')
      .populate('department_id', 'name code')
      .populate('program_id', 'name code');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// POST create student
router.post('/', auth('admin'), async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    const { password, ...data } = student.toObject();
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update student
router.put('/:id', auth('admin'), async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    const student = await Student.findByIdAndUpdate(req.params.id, updateData, { returnDocument: 'after', runValidators: true }).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE student
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
