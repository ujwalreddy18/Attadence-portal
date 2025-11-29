<?php
include 'connect.php';
session_start();

$message = "";

if($_SERVER['REQUEST_METHOD'] == 'POST'){
    $name = $_POST['name'];
    $email = $_POST['email'];
    $roll_no = $_POST['roll_no'];
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);
    
    $query = "INSERT INTO students(name, email, roll_no, password) VALUES('$name', '$email', '$roll_no', '$password')";
    
    if(mysqli_query($conn, $query)){
        $student = mysqli_fetch_assoc(mysqli_query($conn, "SELECT * FROM students WHERE email='$email'"));
        $_SESSION['student_id'] = $student['student_id'];
        $_SESSION['student_name'] = $student['name'];
        header("Location: student_dashboard.php");
        exit();
    } else {
        $message = "<p class='error-msg'>Error: " . mysqli_error($conn) . "</p>";
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Registration</title>
    <style>
        /* ===== GLOBAL STYLES ===== */
        body {
            font-family: 'Poppins', Arial, sans-serif;
            background: linear-gradient(135deg, #6a11cb, #2575fc);
            height: 100vh;
            margin: 0;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        /* ===== CARD CONTAINER ===== */
        .register-container {
            background: #ffffff;
            border-radius: 15px;
            padding: 40px 35px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            width: 100%;
            max-width: 420px;
            box-sizing: border-box;
            text-align: center;
            animation: fadeIn 0.6s ease-in-out;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        h2 {
            color: #2575fc;
            margin-bottom: 25px;
            font-weight: 600;
        }

        /* ===== INPUT FIELDS ===== */
        input {
            width: 100%;
            padding: 12px 15px;
            margin: 10px 0;
            border: 1.5px solid #ddd;
            border-radius: 8px;
            font-size: 15px;
            outline: none;
            transition: all 0.3s ease;
        }

        input:focus {
            border-color: #2575fc;
            box-shadow: 0 0 6px rgba(37,117,252,0.4);
        }

        /* ===== BUTTON ===== */
        button {
            width: 100%;
            padding: 12px;
            background: #2575fc;
            border: none;
            border-radius: 8px;
            color: #fff;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.3s ease, transform 0.2s ease;
        }

        button:hover {
            background: #1a5edb;
            transform: scale(1.02);
        }

        /* ===== ERROR MESSAGE ===== */
        .error-msg {
            color: #ff3333;
            background: #ffe6e6;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 15px;
            font-size: 14px;
            text-align: left;
        }

        /* ===== LINK SECTION ===== */
        p {
            margin-top: 20px;
            font-size: 14px;
            color: #555;
        }

        a {
            color: #2575fc;
            text-decoration: none;
            font-weight: 500;
        }

        a:hover {
            text-decoration: underline;
        }

        /* ===== RESPONSIVE DESIGN ===== */
        @media (max-width: 500px) {
            .register-container {
                padding: 30px 25px;
            }

            h2 {
                font-size: 22px;
            }

            button {
                font-size: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="register-container">
        <h2>Student Registration</h2>
        <?php echo $message; ?>
        
        <form method="POST">
            <input type="text" name="name" placeholder="Full Name" required>
            <input type="email" name="email" placeholder="Email Address" required>
            <input type="text" name="roll_no" placeholder="Roll Number" required>
            <input type="password" name="password" placeholder="Password" required>
            <button type="submit">Register</button>
        </form>
        
        <p>Already registered? <a href="student_login.php">Login here</a></p>
    </div>
</body>
</html>
