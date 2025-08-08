<?php
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Content-Type: application/json');


require_once __DIR__ . '/vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

// Preflight (CORS OPTIONS request)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}


session_start();
include('include/db.php');

// ✅ Controllo JSON valido
$data = json_decode(file_get_contents("php://input"), true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Richiesta non valida']);
    exit;
}

$email = $data['email'] ?? '';

if (!$email) {
    http_response_code(400);
    echo json_encode(['error' => 'Email mancante']);
    exit;
}

// ✅ Controllo esistenza email
$stmt = $conn->prepare("SELECT user_id FROM cs_users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if (!$result || !$row = $result->fetch_assoc()) {
    http_response_code(404);
    echo json_encode(['error' => 'Email non trovata']);
    exit;
}

// Qui metti generazione token, salvataggio e invio email

$user_id = $row['user_id'];

// 1. Genera un token sicuro
$token = bin2hex(random_bytes(32));

// 2. Imposta scadenza (es: 1 ora da ora)
$expiry = date('Y-m-d H:i:s', time() + 3600); // 1 ora

// 3. Salva nel DB
$stmt = $conn->prepare("UPDATE cs_users SET reset_token = ?, reset_token_expiry = ? WHERE user_id = ?");
$stmt->bind_param("ssi", $token, $expiry, $user_id);
$stmt->execute();


$baseUrl = $_ENV['BASE_URL'];
$resetLink = $baseUrl . "/reset-password?token=" . $token;

// ⚠️ Usa mail() solo per test locali (altrimenti usa PHPMailer o simili)
mail($email, "Reset Password", "Clicca qui per reimpostare la password: $resetLink");


// ✅ Risposta JSON SEMPRE
echo json_encode([
    'success' => true,
    'message' => 'Controlla la tua email.',
    'debug_link' => $resetLink
]);
