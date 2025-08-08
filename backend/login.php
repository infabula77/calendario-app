<?php


// Gestione preflight CORS (richiesta OPTIONS)
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Content-Type: application/json');

// Gestione preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

session_start();
include('include/db.php');

$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'];
$password = $data['password'];
$remember = $data['remember'] ?? false;

$stmt = $conn->prepare("SELECT * FROM cs_users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)");
$stmt->bind_param("ss", $email, $email);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    if (password_verify($password, $row['password_hash'])) {

error_log('FILE: ' . $row['file']);
error_log('CLIENTS: ' . $row['clients']);
error_log('USERNAME: ' . $row['username']);
error_log('LEVEL: ' . $row['user_level']);

        $_SESSION['user_id'] = $row['user_id'];
        $_SESSION['username'] = $row['username'];
        $_SESSION['user_level'] = $row['user_level'];
        $_SESSION['user_file'] = $row['file'];
        $_SESSION['user_clients'] = $row['clients'];

        if ($remember) {
            $token = bin2hex(random_bytes(32));

            setcookie(
                "cal_auth_token",
                $token,
                [
                    "expires" => time() + (86400 * 30),
                    "path" => "/",
                    "secure" => false,     // ✅ locale, quindi deve essere false
                    "httponly" => false,   // ✅ solo per debug; metti true in produzione
                    "samesite" => 'Lax'    // ✅ obbligatorio per farlo inviare a React
                ]
            );

            $expiry = date("Y-m-d H:i:s", time() + (86400 * 30));

            $stmt = $conn->prepare("UPDATE cs_users SET remember_token = ?, 	remember_token_expiry = ? WHERE user_id = ?");
            $stmt->bind_param("ssi", $token, $expiry, $row['user_id']);
            $stmt->execute();
        } 

        echo json_encode(["success" => true]);
        exit;
    }
}

http_response_code(401);
echo json_encode(["error" => "Credenziali non valide"]);
exit;
