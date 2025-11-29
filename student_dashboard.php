<?php
include 'connect.php';
session_start();

if(!isset($_SESSION['student_id'])){
    header("Location: student_login.php");
    exit();
}

$student_id = $_SESSION['student_id'];

// Fetch student details
$student_query = "SELECT * FROM students WHERE student_id='$student_id'";
$student_result = mysqli_query($conn, $student_query);
$student = mysqli_fetch_assoc($student_result);

// Fetch attendance records for this student
$query = "SELECT a.*, t.name as teacher_name 
          FROM attendance a
          LEFT JOIN teachers t ON a.teacher_id = t.teacher_id
          WHERE a.student_id='$student_id'
          ORDER BY a.attendance_date DESC";

$result = mysqli_query($conn, $query);

if(!$result){
    die("Query Error: " . mysqli_error($conn));
}

$attendance_count = mysqli_num_rows($result);

// Calculate statistics
$present_count = 0;
$absent_count = 0;
$leave_count = 0;

mysqli_data_seek($result, 0);
while($row = mysqli_fetch_assoc($result)){
    if(strtolower($row['status']) == 'present') $present_count++;
    else if(strtolower($row['status']) == 'absent') $absent_count++;
    else if(strtolower($row['status']) == 'leave') $leave_count++;
}

// Calculate attendance percentage
$attendance_percentage = $attendance_count > 0 ? round(($present_count / $attendance_count) * 100) : 0;

mysqli_data_seek($result, 0);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Attendance Dashboard</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
        }

        /* ===== HEADER ===== */
        .header {
            background: white;
            padding: 25px 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            animation: slideDown 0.5s ease-out;
        }

        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .header-left h1 {
            color: #333;
            margin-bottom: 10px;
            font-size: 28px;
        }

        .header-info {
            display: flex;
            gap: 30px;
            margin-top: 10px;
            font-size: 14px;
            color: #666;
        }

        .header-info span {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .header-info i {
            color: #667eea;
            font-size: 16px;
        }

        .logout-btn {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
            padding: 12px 30px;
            border: none;
            border-radius: 25px;
            cursor: pointer;
            font-weight: bold;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            transition: transform 0.3s, box-shadow 0.3s;
        }

        .logout-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(245, 87, 108, 0.3);
        }

        /* ===== STATS CONTAINER ===== */
        .stats-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            text-align: center;
            position: relative;
            overflow: hidden;
            transition: transform 0.3s, box-shadow 0.3s;
            animation: fadeInUp 0.6s ease-out;
        }

        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .stat-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .stat-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, #667eea, #764ba2);
        }

        .stat-card.present::before {
            background: linear-gradient(90deg, #00d2fc, #3677ff);
        }

        .stat-card.absent::before {
            background: linear-gradient(90deg, #ff6b6b, #ff8c8c);
        }

        .stat-card.leave::before {
            background: linear-gradient(90deg, #ffa502, #ffb84d);
        }

        .stat-card.percentage::before {
            background: linear-gradient(90deg, #667eea, #764ba2);
        }

        .stat-icon {
            font-size: 32px;
            margin-bottom: 15px;
        }

        .stat-card.present .stat-icon { color: #3677ff; }
        .stat-card.absent .stat-icon { color: #ff6b6b; }
        .stat-card.leave .stat-icon { color: #ffa502; }
        .stat-card.percentage .stat-icon { color: #667eea; }

        .stat-label {
            color: #999;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
            font-weight: 600;
        }

        .stat-number {
            font-size: 48px;
            font-weight: bold;
            color: #333;
        }

        .stat-card.present .stat-number { color: #3677ff; }
        .stat-card.absent .stat-number { color: #ff6b6b; }
        .stat-card.leave .stat-number { color: #ffa502; }
        .stat-card.percentage .stat-number { color: #667eea; }

        /* ===== ATTENDANCE TABLE ===== */
        .attendance-section {
            background: white;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            animation: fadeInUp 0.8s ease-out;
        }

        .section-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px 30px;
            display: flex;
            align-items: center;
            gap: 15px;
        }

        .section-header i {
            font-size: 24px;
        }

        .section-header h2 {
            margin: 0;
            font-size: 22px;
        }

        .table-wrapper {
            overflow-x: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        thead {
            background: #f8f9fa;
            border-bottom: 2px solid #e9ecef;
        }

        th {
            padding: 20px 25px;
            text-align: left;
            font-weight: 600;
            color: #495057;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        tbody tr {
            border-bottom: 1px solid #e9ecef;
            transition: background-color 0.3s;
        }

        tbody tr:hover {
            background-color: #f8f9fa;
        }

        td {
            padding: 18px 25px;
            color: #495057;
        }

        .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .status-present {
            background: #d4edda;
            color: #155724;
        }

        .status-present::before {
            content: '✓';
            font-weight: bold;
        }

        .status-absent {
            background: #f8d7da;
            color: #721c24;
        }

        .status-absent::before {
            content: '✗';
            font-weight: bold;
        }

        .status-leave {
            background: #fff3cd;
            color: #856404;
        }

        .status-leave::before {
            content: '!';
            font-weight: bold;
        }

        /* ===== NO DATA MESSAGE ===== */
        .no-data {
            padding: 60px 30px;
            text-align: center;
            color: #999;
        }

        .no-data i {
            font-size: 64px;
            color: #ddd;
            margin-bottom: 20px;
            display: block;
        }

        .no-data h3 {
            color: #495057;
            margin-bottom: 10px;
        }

        /* ===== PROGRESS BAR ===== */
        .progress-bar {
            width: 100%;
            height: 8px;
            background: #e9ecef;
            border-radius: 10px;
            margin-top: 15px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea, #764ba2);
            width: 0%;
            transition: width 0.5s ease;
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 768px) {
            .header {
                flex-direction: column;
                text-align: center;
                gap: 20px;
            }

            .header-info {
                flex-direction: column;
                gap: 10px;
            }

            .stats-container {
                grid-template-columns: repeat(2, 1fr);
            }

            th, td {
                padding: 15px 12px;
                font-size: 12px;
            }

            .section-header {
                padding: 20px;
            }

            .stat-number {
                font-size: 36px;
            }
        }

        @media (max-width: 480px) {
            .stats-container {
                grid-template-columns: 1fr;
            }

            table {
                font-size: 12px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- HEADER -->
        <div class="header">
            <div class="header-left">
                <h1><i class="fas fa-user-circle"></i> Welcome, <?php echo htmlspecialchars($student['name']); ?></h1>
                <div class="header-info">
                    <span><i class="fas fa-id-card"></i> Roll: <?php echo htmlspecialchars($student['roll_no']); ?></span>
                    <span><i class="fas fa-envelope"></i> <?php echo htmlspecialchars($student['email']); ?></span>
                </div>
            </div>
            <a href="student_logout.php" class="logout-btn">
                <i class="fas fa-sign-out-alt"></i> Logout
            </a>
        </div>

        <!-- STATISTICS -->
        <div class="stats-container">
            <div class="stat-card percentage">
                <div class="stat-icon"><i class="fas fa-chart-pie"></i></div>
                <div class="stat-label">Attendance %</div>
                <div class="stat-number"><?php echo $attendance_percentage; ?>%</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: <?php echo $attendance_percentage; ?>%"></div>
                </div>
            </div>

            <div class="stat-card present">
                <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
                <div class="stat-label">Present</div>
                <div class="stat-number"><?php echo $present_count; ?></div>
            </div>

            <div class="stat-card absent">
                <div class="stat-icon"><i class="fas fa-times-circle"></i></div>
                <div class="stat-label">Absent</div>
                <div class="stat-number"><?php echo $absent_count; ?></div>
            </div>

            <div class="stat-card leave">
                <div class="stat-icon"><i class="fas fa-calendar-times"></i></div>
                <div class="stat-label">Leave</div>
                <div class="stat-number"><?php echo $leave_count; ?></div>
            </div>
        </div>

        <!-- ATTENDANCE TABLE -->
        <div class="attendance-section">
            <div class="section-header">
                <i class="fas fa-list"></i>
                <h2>Attendance Records</h2>
            </div>

            <?php if($attendance_count > 0): ?>
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>📅 Date</th>
                            <th>✓ Status</th>
                            <th>👨‍🏫 Teacher</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php while($row = mysqli_fetch_assoc($result)): ?>
                        <tr>
                            <td><?php echo date('d M Y', strtotime($row['attendance_date'])); ?></td>
                            <td>
                                <span class="status-badge status-<?php echo strtolower($row['status']); ?>">
                                    <?php echo ucfirst($row['status']); ?>
                                </span>
                            </td>
                            <td><?php echo $row['teacher_name'] ? htmlspecialchars($row['teacher_name']) : 'N/A'; ?></td>
                        </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            </div>
            <?php else: ?>
            <div class="no-data">
                <i class="fas fa-inbox"></i>
                <h3>No Attendance Records Yet</h3>
                <p>Your attendance records will appear here once teachers mark your attendance.</p>
            </div>
            <?php endif; ?>
        </div>
    </div>
</body>
</html>