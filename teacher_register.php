<?php
include 'connect.php';
session_start();

$message = "";

if($_SERVER['REQUEST_METHOD'] == 'POST'){
    $name = $_POST['name'];
    $email = $_POST['email'];
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);

    $query = "INSERT INTO teachers(name, email, password) VALUES('$name', '$email', '$password')";

    if(mysqli_query($conn, $query)){
        $teacher = mysqli_fetch_assoc(mysqli_query($conn, "SELECT * FROM teachers WHERE email='$email'"));
        $_SESSION['teacher_id'] = $teacher['teacher_id'];
        $_SESSION['teacher_name'] = $teacher['name'];
        header("Location: teacher_dashboard.php");
        exit();
    } else {
        $message = "<div class='alert error'>Error: " . mysqli_error($conn) . "</div>";
    }
}
?>

<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Teacher Registration</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  /* ===== Global Styles ===== */
  body {
    font-family: 'Poppins', sans-serif;
    background: linear-gradient(135deg, #1e3c72, #2a5298);
    height: 100vh;
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ===== Registration Card ===== */
  .card {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 20px;
    padding: 40px 35px;
    width: 100%;
    max-width: 420px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
    text-align: center;
    color: #fff;
    animation: fadeIn 0.8s ease-in-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  h2 {
    margin-bottom: 20px;
    font-weight: 600;
    letter-spacing: 0.5px;
    color: #ffffff;
  }

  /* ===== Input Fields ===== */
  input {
    width: 100%;
    padding: 12px 15px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.4);
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    font-size: 15px;
    outline: none;
    margin-bottom: 15px;
    transition: all 0.3s ease;
  }

  input::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }

  input:focus {
    border-color: #ffffff;
    box-shadow: 0 0 8px rgba(255, 255, 255, 0.4);
  }

  /* ===== Button ===== */
  button {
    width: 100%;
    padding: 12px;
    border-radius: 10px;
    border: none;
    background: #00b894;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.3s ease, transform 0.2s ease;
  }

  button:hover {
    background: #019874;
    transform: scale(1.03);
  }

  /* ===== Message Styling ===== */
  .alert.error {
    background: rgba(255, 0, 0, 0.15);
    color: #ff6b6b;
    padding: 10px;
    border-radius: 8px;
    margin-bottom: 15px;
    font-size: 14px;
    text-align: left;
  }

  /* ===== Footer Text ===== */
  p {
    margin-top: 15px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
  }

  a {
    color: #00b894;
    text-decoration: none;
    font-weight: 500;
  }

  a:hover {
    text-decoration: underline;
  }

  /* ===== Responsive ===== */
  @media (max-width: 500px) {
    .card {
      padding: 30px 25px;
      max-width: 90%;
    }
    h2 {
      font-size: 22px;
    }
  }
</style>
</head>
<body>
  <div class="card">
    <h2>Teacher Registration</h2>
    <?php echo $message; ?>
    <form method="post">
      <input name="name" type="text" placeholder="Full name" required>
      <input name="email" type="email" placeholder="Email address" required>
      <input name="password" type="password" placeholder="Password" required>
      <button type="submit">Create Account</button>
    </form>
    <p>Already registered? <a href="teacher_login.php">Login</a></p>
  </div>
</body>
</html>
