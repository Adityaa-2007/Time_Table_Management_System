<?php
session_start();
header("Content-Type: application/json");
require_once "../db.php";

$data = json_decode(file_get_contents("php://input"), true);
$username = trim($data["username"] ?? "");
$password = trim($data["password"] ?? "");

if ($username === "" || $password === "") {
    echo json_encode(["success" => false, "message" => "Missing credentials"]);
    exit;
}

$hashedPassword = hash("sha256", $password);

$stmt = $conn->prepare("SELECT id FROM admins WHERE username = ? AND password = ?");
$stmt->bind_param("ss", $username, $hashedPassword);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $_SESSION["admin_logged_in"] = true;
    $_SESSION["admin_user"] = $username;
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "message" => "Invalid username or password"]);
}
?>
