<?php
session_start();
header("Content-Type: application/json");
require_once "../db.php";

$method = $_SERVER["REQUEST_METHOD"];

// 1. GET: Fetch timetable (Student & Admin)
if ($method === "GET") {
    $classCode = $_GET["class_code"] ?? "CSE-AIML-3";

    $stmt = $conn->prepare("SELECT id, class_code AS classCode, day, time_slot AS timeSlot, subject, faculty, room FROM timetable WHERE class_code = ?");
    $stmt->bind_param("s", $classCode);
    $stmt->execute();
    $result = $stmt->get_result();

    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }

    echo json_encode($rows);
    exit;
}

// 2. POST: Add a new class (Admin only)
if ($method === "POST") {
    if (empty($_SESSION["admin_logged_in"])) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Unauthorized"]);
        exit;
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $classCode = trim($data["classCode"] ?? "");
    $day       = trim($data["day"] ?? "");
    $timeSlot  = trim($data["timeSlot"] ?? "");
    $subject   = trim($data["subject"] ?? "");
    $faculty   = trim($data["faculty"] ?? "");
    $room      = trim($data["room"] ?? "");

    if ($timeSlot === "01:25 - 02:10") {
        echo json_encode(["success" => false, "message" => "Cannot schedule during lunch break."]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO timetable (class_code, day, time_slot, subject, faculty, room) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $classCode, $day, $timeSlot, $subject, $faculty, $room);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "id" => $stmt->insert_id]);
    } else {
        echo json_encode(["success" => false, "message" => "Slot already occupied or database error."]);
    }
    exit;
}

// 3. PUT: Edit an existing class directly (Admin only)
if ($method === "PUT") {
    if (empty($_SESSION["admin_logged_in"])) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Unauthorized"]);
        exit;
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $id       = intval($data["id"] ?? 0);
    $day      = trim($data["day"] ?? "");
    $timeSlot = trim($data["timeSlot"] ?? "");
    $subject  = trim($data["subject"] ?? "");
    $faculty  = trim($data["faculty"] ?? "");
    $room     = trim($data["room"] ?? "");

    if ($timeSlot === "01:25 - 02:10") {
        echo json_encode(["success" => false, "message" => "Cannot schedule during lunch break."]);
        exit;
    }

    $stmt = $conn->prepare("UPDATE timetable SET day = ?, time_slot = ?, subject = ?, faculty = ?, room = ? WHERE id = ?");
    $stmt->bind_param("sssssi", $day, $timeSlot, $subject, $faculty, $room, $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => "Slot conflict or database error."]);
    }
    exit;
}

// 4. DELETE: Remove a class (Admin only)
if ($method === "DELETE") {
    if (empty($_SESSION["admin_logged_in"])) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Unauthorized"]);
        exit;
    }

    $id = intval($_GET["id"] ?? 0);
    $stmt = $conn->prepare("DELETE FROM timetable WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to delete class."]);
    }
    exit;
}
?>
