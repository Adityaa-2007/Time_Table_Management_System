<?php
header("Content-Type: application/json");
require_once "../db.php";

$data = json_decode(file_get_contents("php://input"), true);
$username = trim($data["username"] ?? "");
$password = trim($data["password"] ?? "");

if ($username === "" || $password === "") {
    echo json_encode(["success" => false, "message" => "Username and password are required."]);
    exit;
}

if (strlen($password) < 4) {
    echo json_encode(["success" => false, "message" => "Password must be at least 4 characters."]);
    exit;
}

// Check if username already exists
$check = $conn->prepare("SELECT id FROM admins WHERE username = ?");
$check->bind_param("s", $username);
$check->execute();
if ($check->get_result()->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Username already taken. Choose another."]);
    exit;
}

$hashedPassword = hash("sha256", $password);
$stmt = $conn->prepare("INSERT INTO admins (username, password) VALUES (?, ?)");
$stmt->bind_param("ss", $username, $hashedPassword);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Account created! You can now log in."]);
} else {
    echo json_encode(["success" => false, "message" => "Registration failed. Try again."]);
}
?>
