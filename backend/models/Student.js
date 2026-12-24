const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema(
  {
    enrollment_no: { type: String, required: true, unique: true, trim: true },
    full_name:     { type: String, required: true, trim: true },
    email:         { type: String, required: true, unique: true, lowercase: true },
    password:      { type: String, required: true },
    phone:         { type: String },
    gender:        { type: String, enum: ['Male', 'Female', 'Other'] },
    date_of_birth: { type: Date },
    address:       { type: String },
    department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    program_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Program' },
    current_semester: { type: Number, default: 1 },
    batch_year:    { type: Number },
    status:        { type: String, enum: ['active', 'alumni', 'dropped'], default: 'active' },
  },
  { timestamps: true }
);

studentSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});

studentSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('Student', studentSchema);
