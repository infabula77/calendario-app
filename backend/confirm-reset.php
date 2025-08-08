<?php
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST');
header('Content-Type: application/json');

include('include/db.php');

$data = json_decode(file_get_contents("php://input"), true);
$token = $data['token'] ?? '';
$password = $data['password'] ?? '';

if (!$token || !$password) {
  echo json_encode(["message" => "Dati mancanti."]);
  exit;
}

$stmt = $conn->prepare("SELECT user_id FROM cs_users WHERE reset_token = ? AND reset_expiry > NOW()");
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
  $hash = password_hash($password, PASSWORD_DEFAULT);

  $stmt = $conn->prepare("UPDATE cs_users SET password_hash = ?, reset_token = NULL, reset_expiry = NULL WHERE user_id = ?");
  $stmt->bind_param("si", $hash, $row['user_id']);
  $stmt->execute();

  echo json_encode(["message" => "Password aggiornata."]);
  exit;
}

echo json_encode(["message" => "Token non valido o scaduto."]);
exit;
