require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Student  = require('../models/Student');
const Staff    = require('../models/Staff');
const { Department, Program, Subject } = require('../models/Academic');
const { ClassSession, AttendanceRecord, AttendanceSummary } = require('../models/Attendance');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    Department.deleteMany({}),
    Program.deleteMany({}),
    Subject.deleteMany({}),
    Staff.deleteMany({}),
    Student.deleteMany({}),
    ClassSession.deleteMany({}),
    AttendanceRecord.deleteMany({}),
    AttendanceSummary.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Departments
  const cse = await Department.create({ name: 'Computer Science & Engineering', code: 'CSE', description: 'CS department' });
  const ece = await Department.create({ name: 'Electronics & Communication',    code: 'ECE', description: 'ECE department' });

  // Programs
  const btech_cse = await Program.create({ name: 'B.Tech CSE', code: 'BTCSE', department_id: cse._id, total_semesters: 8, degree_type: 'B.Tech' });
  const mtech_cse = await Program.create({ name: 'M.Tech CSE', code: 'MTCSE', department_id: cse._id, total_semesters: 4, degree_type: 'M.Tech' });

  // Subjects
  const subjects = await Subject.insertMany([
    { name: 'Data Structures',          code: 'CS201', program_id: btech_cse._id, semester: 3, credits: 4, type: 'theory' },
    { name: 'Database Management',      code: 'CS202', program_id: btech_cse._id, semester: 3, credits: 4, type: 'theory' },
    { name: 'Operating Systems',        code: 'CS301', program_id: btech_cse._id, semester: 5, credits: 3, type: 'theory' },
    { name: 'DS Lab',                   code: 'CS201L', program_id: btech_cse._id, semester: 3, credits: 2, type: 'lab' },
    { name: 'Machine Learning',         code: 'MT101', program_id: mtech_cse._id, semester: 1, credits: 4, type: 'theory' },
  ]);

  // Staff
  await Staff.create({
    employee_id:   'EMP001',
    full_name:     'Dr. Rajesh Kumar',
    email:         'rajesh@university.edu',
    password:      'staff123',
    phone:         '9876543210',
    designation:   'Associate Professor',
    department_id: cse._id,
    subject_ids:   [subjects[0]._id, subjects[3]._id],
    role:          'faculty',
  });

  await Staff.create({
    employee_id:   'EMP002',
    full_name:     'Prof. Anita Sharma',
    email:         'anita@university.edu',
    password:      'staff123',
    phone:         '9876543211',
    designation:   'Professor & HOD',
    department_id: cse._id,
    subject_ids:   [subjects[1]._id, subjects[2]._id],
    role:          'hod',
  });

  await Staff.create({
    employee_id:   'ADM001',
    full_name:     'Admin User',
    email:         'admin@university.edu',
    password:      'admin123',
    designation:   'System Admin',
    department_id: cse._id,
    role:          'admin',
  });

  // Students
  // create() runs the password hashing in the model; insertMany() would skip it
  await Student.create([
    { enrollment_no: '21CSE001', full_name: 'Arjun Mehta',     email: 'arjun@student.edu',   password: 'student123', department_id: cse._id, program_id: btech_cse._id, current_semester: 3, batch_year: 2021, gender: 'Male' },
    { enrollment_no: '21CSE002', full_name: 'Priya Reddy',     email: 'priya@student.edu',   password: 'student123', department_id: cse._id, program_id: btech_cse._id, current_semester: 3, batch_year: 2021, gender: 'Female' },
    { enrollment_no: '21CSE003', full_name: 'Rahul Singh',     email: 'rahul@student.edu',   password: 'student123', department_id: cse._id, program_id: btech_cse._id, current_semester: 3, batch_year: 2021, gender: 'Male' },
    { enrollment_no: '21CSE004', full_name: 'Sneha Patel',     email: 'sneha@student.edu',   password: 'student123', department_id: cse._id, program_id: btech_cse._id, current_semester: 3, batch_year: 2021, gender: 'Female' },
    { enrollment_no: '21CSE005', full_name: 'Vikram Nair',     email: 'vikram@student.edu',  password: 'student123', department_id: cse._id, program_id: btech_cse._id, current_semester: 3, batch_year: 2021, gender: 'Male' },
  ]);

  console.log('Seed data inserted successfully!');
  console.log('\nLogin credentials:');
  console.log('  Admin  → admin@university.edu   / admin123');
  console.log('  Staff  → rajesh@university.edu  / staff123');
  console.log('  Staff  → anita@university.edu   / staff123');
  console.log('  Student → arjun@student.edu     / student123');

  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
