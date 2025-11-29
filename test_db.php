<?php
include 'connect.php';

// Test if connection is active
if($conn){
    echo "<h2>✓ Database Connected Successfully!</h2>";
    echo "<p>Host: localhost</p>";
    echo "<p>Database: attendance_db</p>";
    
    // Test a simple query
    $query = "SHOW TABLES";
    $result = mysqli_query($conn, $query);
    
    if($result){
        echo "<h3>Tables in Database:</h3>";
        echo "<ul>";
        while($row = mysqli_fetch_array($result)){
            echo "<li>" . $row[0] . "</li>";
        }
        echo "</ul>";
    }
} else {
    echo "<h2>✗ Connection Failed</h2>";
}

mysqli_close($conn);
?>