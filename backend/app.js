const path = require('path');
const express = require('express');

const app = express();
app.set('query parser', 'simple'); // query values are always text
app.use(express.json({ limit: '200kb' }));

app.use('/api/auth',       require('./routes/auth'));
app.use('/api/students',   require('./routes/students'));
app.use('/api/staff',      require('./routes/staff'));
app.use('/api/subjects',   require('./routes/subjects'));
app.use('/api/sessions',   require('./routes/sessions'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/reports',    require('./routes/reports'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// The same server also serves the website
app.use(express.static(path.join(__dirname, '../frontend'), { index: 'login.html' }));

// Broken JSON and similar
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ message: err.status < 500 ? 'The request is not valid' : 'Something went wrong' });
});

module.exports = app;
