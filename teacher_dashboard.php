<?php
include 'connect.php';
session_start();

if(!isset($_SESSION['teacher_id'])){
    header("Location: teacher_login.php");
    exit();
}

$teacher_id = $_SESSION['teacher_id'];
$date = isset($_POST['date']) ? $_POST['date'] : date('Y-m-d');

// Fetch all students
$student_query = "SELECT * FROM students ORDER BY name";
$student_result = mysqli_query($conn, $student_query);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mark Attendance</title>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        /* ===== GLOBAL ===== */
        body {
            font-family: 'Poppins', sans-serif;
            background: linear-gradient(135deg, #1e3c72, #2a5298);
            margin: 0;
            padding: 40px 20px;
            color: #fff;
            min-height: 100vh;
        }

        .container {
            max-width: 1100px;
            margin: 0 auto;
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.25);
            padding: 30px 35px;
            animation: fadeIn 0.6s ease-in-out;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        /* ===== HEADER ===== */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
        }

        .header h2 {
            margin: 0;
            font-weight: 600;
        }

        .logout {
            background: #ef4444;
            border: none;
            color: #fff;
            padding: 10px 16px;
            border-radius: 8px;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.3s ease;
        }

        .logout:hover {
            background: #dc2626;
        }

        /* ===== FORM STYLES ===== */
        .date-form {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            align-items: center;
            margin-bottom: 20px;
        }

        label {
            font-weight: 500;
            color: #f3f4f6;
        }

        input[type="date"] {
            padding: 10px 14px;
            border-radius: 8px;
            border: 1px solid rgba(255,255,255,0.3);
            background: rgba(255,255,255,0.1);
            color: #fff;
            outline: none;
            transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        input[type="date"]:focus {
            border-color: #fff;
            box-shadow: 0 0 6px rgba(255,255,255,0.3);
        }

        button {
            background: #10b981;
            border: none;
            color: #fff;
            padding: 10px 18px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.3s ease, transform 0.2s ease;
        }

        button:hover {
            background: #059669;
            transform: scale(1.03);
        }

        /* ===== TABLE ===== */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            border-radius: 10px;
            overflow: hidden;
            background: rgba(255,255,255,0.1);
        }

        th, td {
            padding: 12px 14px;
            text-align: left;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            color: #e5e7eb;
        }

        th {
            background: rgba(255,255,255,0.15);
            font-weight: 600;
            color: #fff;
        }

        tr:hover {
            background: rgba(255,255,255,0.08);
        }

        select {
            padding: 8px 12px;
            border-radius: 8px;
            border: 1px solid rgba(255,255,255,0.4);
            background: rgba(255,255,255,0.1);
            color: #fff;
            transition: all 0.3s ease;
        }

        select option {
            background: #2a5298;
            color: #fff;
        }

        select:focus {
            border-color: #fff;
        }

        .save-btn {
            background: linear-gradient(90deg, #10b981, #059669);
            color: #fff;
            padding: 12px 20px;
            border-radius: 10px;
            border: none;
            font-weight: 600;
            cursor: pointer;
            transition: 0.3s ease;
            float: right;
            margin-top: 20px;
        }

        .save-btn:hover {
            background: linear-gradient(90deg, #059669, #047857);
            transform: scale(1.03);
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 700px) {
            .date-form {
                flex-direction: column;
                align-items: flex-start;
            }

            .header {
                flex-direction: column;
                align-items: flex-start;
                gap: 10px;
            }

            .save-btn {
                width: 100%;
                float: none;
            }

            table {
                font-size: 14px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Welcome, <?php echo htmlspecialchars($_SESSION['teacher_name']); ?></h2>
            <a href="teacher_logout.php"><button class="logout">Logout</button></a>
        </div>

        <h3 style="margin-bottom:15px;">Mark Student Attendance</h3>

        <form method="POST" class="date-form">
            <label><strong>Select Date:</strong></label>
            <input type="date" name="date" value="<?php echo htmlspecialchars($date); ?>" required>
            <button type="submit">Load Students</button>
        </form>

        <form method="POST" action="save_attendance.php">
            <input type="hidden" name="date" value="<?php echo htmlspecialchars($date); ?>">
            <input type="hidden" name="teacher_id" value="<?php echo htmlspecialchars($teacher_id); ?>">

            <table>
                <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th>Attendance</th>
                </tr>
                <?php while($student = mysqli_fetch_assoc($student_result)): ?>
                <tr>
                    <td><?php echo htmlspecialchars($student['roll_no']); ?></td>
                    <td><?php echo htmlspecialchars($student['name']); ?></td>
                    <td>
                        <select name="attendance[<?php echo $student['student_id']; ?>]" required>
                            <option value="">-- Select --</option>
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="leave">Leave</option>
                        </select>
                    </td>
                </tr>
                <?php endwhile; ?>
            </table>

            <button type="submit" class="save-btn">💾 Save Attendance</button>
        </form>
    </div>
</body>
</html>
