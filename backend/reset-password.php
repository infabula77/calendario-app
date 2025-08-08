<?php

file_put_contents('log.txt', print_r($_SERVER, true) . "\n" . file_get_contents("php://input"));


// CORS
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}


$dotenvPath = __DIR__ . '/vendor/autoload.php';
if (file_exists($dotenvPath)) {
    require_once $dotenvPath;
    $dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
    $dotenv->load();
}


include('include/db.php');

$data = json_decode(file_get_contents("php://input"), true);
$token = $data['token'] ?? '';
$password = $data['password'] ?? '';

if (!$token || !$password) {
  http_response_code(400);
  echo json_encode(['error' => 'Token o password mancante']);
  exit;
}

$stmt = $conn->prepare("SELECT user_id FROM cs_users WHERE reset_token = ? AND reset_token_expiry > NOW()");
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if (!$row = $result->fetch_assoc()) {
  http_response_code(400);
  echo json_encode(['error' => 'Token non valido o scaduto']);
  exit;
}

$hashed = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("UPDATE cs_users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE user_id = ?");
$stmt->bind_param("si", $hashed, $row['user_id']);
$stmt->execute();

echo json_encode(['success' => true]);
exit;
