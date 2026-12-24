// Needs MongoDB running. Uses its own database, which is deleted at the end.
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'only-for-tests';
const app = require('../app');
const Student = require('../models/Student');
const Staff = require('../models/Staff');
const { Subject } = require('../models/Academic');

let server, base, subject, asha, ravi;
const tokens = {};

async function call(who, method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[who] || ''}` },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}
const login = (email, role) => call('', 'POST', '/auth/login', { email, role, password: 'test-pass-1' });

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/attendance_test');
  await mongoose.connection.dropDatabase();
  const password = 'test-pass-1';
  subject = await Subject.create({ name: 'DSA', code: 'T1', program_id: new mongoose.Types.ObjectId(), semester: 3 });
  [asha, ravi] = await Student.create([
    { enrollment_no: '1', full_name: 'Asha', email: 'asha@test.edu', password },
    { enrollment_no: '2', full_name: 'Ravi', email: 'ravi@test.edu', password },
  ]);
  await Staff.create([
    { employee_id: 'E1', full_name: 'Teacher', email: 'teacher@test.edu', password },
    { employee_id: 'E2', full_name: 'Other', email: 'other@test.edu', password },
    { employee_id: 'E3', full_name: 'Admin', email: 'admin@test.edu', password, role: 'admin' },
  ]);
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
  tokens.asha = (await login('asha@test.edu', 'student')).body.token;
  for (const who of ['teacher', 'other', 'admin']) tokens[who] = (await login(`${who}@test.edu`, 'staff')).body.token;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

test('login rejects a wrong password and MongoDB operators', async () => {
  assert.equal((await call('', 'POST', '/auth/login', { email: 'asha@test.edu', role: 'student', password: 'x' })).status, 401);
  assert.equal((await call('', 'POST', '/auth/login', { email: { $ne: '' }, role: 'student', password: 'x' })).status, 400);
});

test('students cannot use staff features or see other students', async () => {
  assert.equal((await call('asha', 'POST', '/attendance/mark', {})).status, 403);
  assert.equal((await call('asha', 'GET', '/students')).status, 403);
  assert.equal((await call('asha', 'POST', '/staff', { role: 'admin' })).status, 403);
  assert.equal((await call('asha', 'GET', `/attendance/summary/${ravi.id}`)).status, 403);
  assert.equal((await call('asha', 'GET', `/attendance/summary/${asha.id}`)).status, 200);
});

test('only the admin can add subjects', async () => {
  const data = { name: 'OS', code: 'T2', program_id: subject.program_id, semester: 3 };
  assert.equal((await call('teacher', 'POST', '/subjects', data)).status, 403);
  assert.equal((await call('admin', 'POST', '/subjects', data)).status, 201);
});

test('marking attendance updates percentages and the low attendance report', async () => {
  const make = () => call('teacher', 'POST', '/sessions', {
    subject_id: subject.id, session_date: '2026-12-01', start_time: '10:00', end_time: '11:00',
  });
  const [one, two] = [(await make()).body, (await make()).body];
  const mark = (who, session, status) => call(who, 'POST', '/attendance/mark', {
    session_id: session._id, records: [{ student_id: asha.id, status }, { student_id: ravi.id, status: 'present' }],
  });
  assert.equal((await mark('other', one, 'present')).status, 403); // another teacher's session
  assert.equal((await mark('teacher', one, 'maybe')).status, 400);
  assert.equal((await mark('teacher', one, 'present')).status, 200);
  assert.equal((await mark('teacher', two, 'absent')).status, 200);
  assert.equal((await mark('teacher', two, 'absent')).status, 200); // marking again must not count twice

  const [summary] = (await call('asha', 'GET', `/attendance/summary/${asha.id}`)).body;
  assert.equal(summary.total_sessions, 2);
  assert.equal(summary.attendance_percentage, 50);
  assert.equal((await call('asha', 'GET', '/attendance/my')).body.length, 2);
  const low = (await call('teacher', 'GET', '/reports/low-attendance?threshold=75')).body;
  assert.deepEqual(low.map((r) => r.student_id.full_name), ['Asha']);
});
