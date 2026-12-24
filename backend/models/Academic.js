const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  code:        { type: String, required: true, unique: true, uppercase: true },
  description: { type: String },
});

const programSchema = new mongoose.Schema({
  name:            { type: String, required: true },
  code:            { type: String, required: true, unique: true },
  department_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  total_semesters: { type: Number, default: 8 },
  degree_type:     { type: String, enum: ['B.Tech', 'M.Tech', 'MBA', 'BCA', 'MCA', 'BSc', 'MSc'], default: 'B.Tech' },
});

const subjectSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  code:       { type: String, required: true, unique: true },
  program_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
  semester:   { type: Number, required: true },
  credits:    { type: Number, default: 3 },
  type:       { type: String, enum: ['theory', 'lab', 'elective'], default: 'theory' },
});

module.exports = {
  Department: mongoose.model('Department', departmentSchema),
  Program:    mongoose.model('Program', programSchema),
  Subject:    mongoose.model('Subject', subjectSchema),
};
