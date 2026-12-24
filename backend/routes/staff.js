const router = require('express').Router();
const Staff  = require('../models/Staff');
const auth   = require('../middleware/auth');

// GET all staff
router.get('/', auth('admin'), async (req, res) => {
  try {
    const staff = await Staff.find({ is_active: true })
      .select('-password')
      .populate('department_id', 'name code')
      .populate('subject_ids', 'name code');
    res.json(staff);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET single staff
router.get('/:id', auth('admin'), async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id)
      .select('-password')
      .populate('department_id', 'name code')
      .populate('subject_ids', 'name code');
    if (!staff) return res.status(404).json({ message: 'Staff not found' });
    res.json(staff);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// POST create staff
router.post('/', auth('admin'), async (req, res) => {
  try {
    const staff = new Staff(req.body);
    await staff.save();
    const { password, ...data } = staff.toObject();
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update staff
router.put('/:id', auth('admin'), async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    const staff = await Staff.findByIdAndUpdate(req.params.id, updateData, { returnDocument: 'after', runValidators: true }).select('-password');
    if (!staff) return res.status(404).json({ message: 'Staff not found' });
    res.json(staff);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
