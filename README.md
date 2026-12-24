# Student Attendance Portal

A university attendance system. Staff mark attendance for each class, students see their own percentage, and reports list everyone below 75%.

![Staff dashboard](docs/staff-dashboard.png)

**Stack:** Node.js, Express.js, MongoDB (Mongoose), HTML, CSS, JavaScript

## Features

- **Students:** see attendance by subject, every class record, and which subjects are below 75%.
- **Faculty:** create a class session, mark everyone present, absent or late, and search students.
- **Reports:** list students below any percentage you choose.
- **Admin:** add subjects and see all staff.

## Run it

You need Node.js 20.19 or newer and [MongoDB Community Server](https://www.mongodb.com/try/download/community) running.

1. Install the packages:

   ```
   cd backend
   npm install
   ```

2. Copy `.env.example` to `.env`. Make a secret with this command and paste it after `JWT_SECRET=`:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Add the sample data and start the app:

   ```
   npm run seed
   npm start
   ```

4. Open http://localhost:5000

The seed clears the database first.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@university.edu` | `admin123` |
| Faculty | `rajesh@university.edu` | `staff123` |
| HOD | `anita@university.edu` | `staff123` |
| Student | `arjun@student.edu` | `student123` |

These are made-up accounts. Don't use these passwords on a public site.

Run the tests with `npm test` in `backend`, while MongoDB is running.

## How it works

| Topic | How | Where |
|---|---|---|
| Login | bcrypt password hashes and a JWT that lasts 8 hours | `backend/routes/auth.js` |
| Roles | The server checks the role on every request | `backend/middleware/auth.js` |
| No double marking | A unique index on session and student | `backend/models/Attendance.js` |
| Percentages | A summary for each student and subject, recalculated after marking. Late counts as attended | `backend/routes/attendance.js` |
| Website | Plain HTML and JavaScript, served by the same Express server | `frontend/` |

## Who can do what

| Action | Student | Faculty | HOD | Admin |
|---|---|---|---|---|
| See own attendance | Yes | | | |
| Mark attendance | | Own sessions | Yes | Yes |
| See students and reports | | Yes | Yes | Yes |
| Manage students, staff and subjects | | | | Yes |

Adding students and staff works through the API (`POST /api/students`, `POST /api/staff`). There is no page for it yet.

## API

| Method | Path |
|---|---|
| POST | `/api/auth/login` |
| GET, POST | `/api/students` |
| GET, PUT, DELETE | `/api/students/:id` |
| GET, POST | `/api/staff` |
| GET, PUT | `/api/staff/:id` |
| GET, POST | `/api/subjects`, `/api/subjects/departments`, `/api/subjects/programs` |
| GET, POST | `/api/sessions` |
| GET, PUT | `/api/sessions/:id` |
| POST | `/api/attendance/mark` |
| GET | `/api/attendance/my` |
| GET | `/api/attendance/session/:session_id` |
| GET | `/api/attendance/summary/:student_id` |
| GET | `/api/attendance/eligible/:subject_id` |
| GET | `/api/reports/low-attendance?threshold=75` |
| GET | `/api/reports/subject/:subject_id` |
| GET | `/api/reports/department/:dept_id` |

## Earlier version

The first version used PHP and MySQL. It is kept on the [`php-version`](../../tree/php-version) branch.
