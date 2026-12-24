const router  = require('express').Router();
const jwt     = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const Student = require('../models/Student');
const Staff   = require('../models/Staff');

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
});

// POST /api/auth/login
router.post('/login', loginLimit, async (req, res) => {
  try {
    const { email, password, role } = req.body;
    // Plain text only, so nobody can send a MongoDB operator like {"$ne": ""}
    if (![email, password, role].every((v) => typeof v === 'string' && v))
      return res.status(400).json({ message: 'Email, password and role required' });

    const isStudent = role === 'student';
    const account = await (isStudent ? Student : Staff).findOne({ email: email.toLowerCase() });
    const allowed = account && (isStudent ? account.status === 'active' : account.is_active);
    if (!allowed || !(await account.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    const user = { id: account._id, name: account.full_name, role: isStudent ? 'student' : account.role };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: { ...user, email: account.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
