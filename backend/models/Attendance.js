const mongoose = require('mongoose');

const classSessionSchema = new mongoose.Schema(
  {
    subject_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    staff_id:       { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
    session_date:   { type: Date, required: true },
    start_time:     { type: String, required: true },
    end_time:       { type: String, required: true },
    topic_covered:  { type: String },
    session_type:   { type: String, enum: ['lecture', 'lab', 'tutorial'], default: 'lecture' },
    room_no:        { type: String },
    status:         { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  },
  { timestamps: true }
);

const attendanceRecordSchema = new mongoose.Schema(
  {
    session_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ClassSession', required: true },
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    status:     { type: String, enum: ['present', 'absent', 'late'], default: 'absent' },
    remarks:    { type: String },
    marked_by:  { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
    marked_at:  { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate attendance per student per session
attendanceRecordSchema.index({ session_id: 1, student_id: 1 }, { unique: true });

const attendanceSummarySchema = new mongoose.Schema(
  {
    student_id:           { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject_id:           { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    semester:             { type: Number, required: true },
    total_sessions:       { type: Number, default: 0 },
    present_count:        { type: Number, default: 0 },
    absent_count:         { type: Number, default: 0 },
    late_count:           { type: Number, default: 0 },
    attendance_percentage:{ type: Number, default: 0 },
    last_updated:         { type: Date, default: Date.now },
  }
);

attendanceSummarySchema.index({ student_id: 1, subject_id: 1 }, { unique: true });

module.exports = {
  ClassSession:       mongoose.model('ClassSession', classSessionSchema),
  AttendanceRecord:   mongoose.model('AttendanceRecord', attendanceRecordSchema),
  AttendanceSummary:  mongoose.model('AttendanceSummary', attendanceSummarySchema),
};
