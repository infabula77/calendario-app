<?php
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
session_start();

// Distruggi sessione
session_unset();
session_destroy();

// Cancella cookie
setcookie("cal_auth_token", "", time() - 3600, "/");

echo json_encode(["success" => true]);
