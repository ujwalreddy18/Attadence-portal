<?php
include 'connect.php';
session_start();

if(!isset($_SESSION['teacher_id'])){
    header("Location: teacher_login.php");
    exit();
}
$teacher_id = $_SESSION['teacher_id'];
$message = isset($_SESSION['success_message']) ? $_SESSION['success_message'] : '';
unset($_SESSION['success_message']);
$date = isset($_POST['date']) ? $_POST['date'] : date('Y-m-d');
$student_query = "SELECT * FROM students ORDER BY name";
$student_result = mysqli_query($conn, $student_query);
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mark Attendance</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  /* ===== GLOBAL ===== */
  body {
    font-family: 'Poppins', sans-serif;
    background: linear-gradient(135deg, #1e3c72, #2a5298);
    min-height: 100vh;
    margin: 0;
    padding: 30px;
    color: #111;
  }

  .wrap {
    max-width: 1100px;
    margin: 0 auto;
  }

  /* ===== HEADER ===== */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(255,255,255,0.15);
    backdrop-filter: blur(15px);
    -webkit-backdrop-filter: blur(15px);
    padding: 20px 25px;
    border-radius: 16px;
    color: #fff;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    margin-bottom: 20px;
  }

  .header h2 {
    margin: 0;
    font-weight: 600;
  }

  .header div small {
    color: rgba(255,255,255,0.8);
  }

  .logout {
    background: #ef4444;
    color: #fff;
    padding: 10px 16px;
    border-radius: 10px;
    text-decoration: none;
    font-weight: 500;
    transition: all 0.3s ease;
  }

  .logout:hover {
    background: #dc2626;
  }

  /* ===== CARD ===== */
  .card {
    background: rgba(255,255,255,0.15);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 16px;
    padding: 25px 30px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.25);
    color: #fff;
    animation: fadeIn 0.6s ease-in-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* ===== MESSAGES ===== */
  .success-msg {
    background: rgba(16, 185, 129, 0.15);
    color: #d1fae5;
    padding: 10px;
    border-radius: 8px;
    margin-bottom: 12px;
  }

  /* ===== FORMS ===== */
  form.inline {
    display: flex;
    gap: 12px;
    align-items: center;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }

  label {
    font-weight: 500;
    color: #e0e7ff;
  }

  input[type=date] {
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,0.4);
    background: rgba(255,255,255,0.1);
    color: #fff;
    outline: none;
    transition: all 0.3s ease;
  }

  input[type=date]:focus {
    border-color: #ffffff;
    box-shadow: 0 0 5px rgba(255,255,255,0.3);
  }

  button.load {
    padding: 10px 18px;
    border-radius: 10px;
    border: none;
    background: #4f46e5;
    color: #fff;
    cursor: pointer;
    font-weight: 500;
    transition: 0.3s ease;
  }

  button.load:hover {
    background: #4338ca;
    transform: scale(1.03);
  }

  /* ===== TABLE ===== */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 15px;
    background: rgba(255,255,255,0.08);
    border-radius: 10px;
    overflow: hidden;
  }

  th, td {
    padding: 14px;
    text-align: left;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    color: #f1f5f9;
  }

  th {
    background: rgba(255,255,255,0.15);
    font-weight: 600;
  }

  select {
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.4);
    background: rgba(255,255,255,0.1);
    color: #fff;
    outline: none;
    transition: all 0.3s ease;
  }

  select option {
    background: #2a5298;
    color: #fff;
  }

  select:focus {
    border-color: #ffffff;
  }

  /* ===== SAVE BUTTON ===== */
  .save {
    background: linear-gradient(90deg, #10b981, #059669);
    color: #fff;
    padding: 12px 20px;
    border-radius: 10px;
    border: none;
    font-weight: 600;
    cursor: pointer;
    transition: 0.3s ease;
  }

  .save:hover {
    background: linear-gradient(90deg, #059669, #047857);
    transform: scale(1.03);
  }

  .bottom {
    margin-top: 16px;
    text-align: right;
  }

  @media(max-width: 700px) {
    form.inline {
      flex-direction: column;
      align-items: flex-start;
    }

    table {
      font-size: 14px;
    }

    .save {
      width: 100%;
    }
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div>
        <h2><?php echo htmlspecialchars($_SESSION['teacher_name']); ?></h2>
        <small>Mark attendance for your class</small>
      </div>
      <div>
        <a href="teacher_logout.php" class="logout">Logout</a>
      </div>
    </div>

    <div class="card">
      <?php if($message): ?>
        <div class="success-msg"><?php echo htmlspecialchars($message); ?></div>
      <?php endif; ?>

      <form method="POST" class="inline">
        <label><strong>Date:</strong></label>
        <input type="date" name="date" value="<?php echo htmlspecialchars($date); ?>">
        <button type="submit" class="load">Load</button>
      </form>

      <form method="POST" action="save_attendance.php">
        <input type="hidden" name="date" value="<?php echo htmlspecialchars($date); ?>">
        <input type="hidden" name="teacher_id" value="<?php echo htmlspecialchars($teacher_id); ?>">

        <table>
          <thead>
            <tr><th>Roll No</th><th>Student Name</th><th style="width:200px">Attendance</th></tr>
          </thead>
          <tbody>
            <?php while($s = mysqli_fetch_assoc($student_result)): ?>
            <tr>
              <td><?php echo htmlspecialchars($s['roll_no']); ?></td>
              <td><?php echo htmlspecialchars($s['name']); ?></td>
              <td>
                <select name="attendance[<?php echo $s['student_id']; ?>]" required>
                  <option value="">-- Select --</option>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="leave">Leave</option>
                </select>
              </td>
            </tr>
            <?php endwhile; ?>
          </tbody>
        </table>

        <div class="bottom">
          <button type="submit" class="save">💾 Save Attendance</button>
        </div>
      </form>
    </div>
  </div>
</body>
</html>
