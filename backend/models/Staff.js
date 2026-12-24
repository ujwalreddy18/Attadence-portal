const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const staffSchema = new mongoose.Schema(
  {
    employee_id:   { type: String, required: true, unique: true },
    full_name:     { type: String, required: true },
    email:         { type: String, required: true, unique: true, lowercase: true },
    password:      { type: String, required: true },
    phone:         { type: String },
    designation:   { type: String },
    department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    subject_ids:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    role:          { type: String, enum: ['faculty', 'hod', 'admin'], default: 'faculty' },
    is_active:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

staffSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});

staffSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('Staff', staffSchema);
