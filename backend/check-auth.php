<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

session_start();

include('include/db.php');

$response = [
    "loggedIn" => false,
    "session" => false,
    "cookie" => false
];

// ✅ Caso 1: sessione già attiva
if (isset($_SESSION['user_id'])) {
    $response["loggedIn"] = true;
    $response["session"] = true;
    $response["user_id"] = $_SESSION['user_id'];
    $response["username"] = $_SESSION['username'];
    $response["user_level"] = $_SESSION['user_level'];
    $response["user_file"] = $_SESSION['user_file'] ?? null;
    $response["user_clients"] = $_SESSION['user_clients'] ?? null;
}

// ✅ Caso 2: autenticazione tramite cookie
elseif (isset($_COOKIE['cal_auth_token'])) {
    $token = $_COOKIE['cal_auth_token'];
    $stmt = $conn->prepare("SELECT user_id, username, user_level, file, clients FROM cs_users WHERE remember_token = ? AND remember_token_expiry > NOW()");
    $stmt->bind_param("s", $token);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $_SESSION['user_id'] = $row['user_id'];
        $_SESSION['username'] = $row['username'];
        $_SESSION['user_level'] = $row['user_level'];
        $_SESSION['user_file'] = $row['file'];
        $_SESSION['user_clients'] = $row['clients'];

        $response["loggedIn"] = true;
        $response["cookie"] = true;
        $response["user_id"] = $row['user_id'];
        $response["username"] = $row['username'];
        $response["user_level"] = $row['user_level'];
        $response["user_file"] = $row['file'];
        $response["user_clients"] = $row['clients'];
    }
}

// ✅ Se ci sono client_id, carica i nomi dalla tabella cs_clients
if (!empty($response["user_clients"])) {
    $clientIds = explode(',', $response["user_clients"]);
    $placeholders = implode(',', array_fill(0, count($clientIds), '?'));
    $stmtClients = $conn->prepare("SELECT client_id, client_name FROM cs_clients WHERE client_id IN ($placeholders)");
    $stmtClients->bind_param(str_repeat('i', count($clientIds)), ...$clientIds);
    $stmtClients->execute();
    $resClients = $stmtClients->get_result();

    $clientList = [];
    while ($clientRow = $resClients->fetch_assoc()) {
        $clientList[] = [
            'id' => $clientRow['client_id'],
            'name' => $clientRow['client_name']
        ];
    }
    $response['user_clients_list'] = $clientList;
}

// ✅ Output finale unico
echo json_encode($response);
exit;
