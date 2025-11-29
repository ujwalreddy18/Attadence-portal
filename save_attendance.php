<?php
include 'connect.php';
session_start();

if(!isset($_SESSION['teacher_id'])){
    header("Location: teacher_login.php");
    exit();
}

$date = $_POST['date'];
$teacher_id = $_POST['teacher_id'];
$attendance = $_POST['attendance'];

foreach($attendance as $student_id => $status){
    $check_query = "SELECT * FROM attendance WHERE student_id='$student_id' AND attendance_date='$date'";
    $check_result = mysqli_query($conn, $check_query);
    
    if(mysqli_num_rows($check_result) > 0){
        $update_query = "UPDATE attendance SET status='$status', teacher_id='$teacher_id' WHERE student_id='$student_id' AND attendance_date='$date'";
        mysqli_query($conn, $update_query);
    } else {
        $insert_query = "INSERT INTO attendance(student_id, teacher_id, attendance_date, status) VALUES('$student_id', '$teacher_id', '$date', '$status')";
        mysqli_query($conn, $insert_query);
    }
}

header("Location: teacher_dashboard.php?success=1");
exit();
?>