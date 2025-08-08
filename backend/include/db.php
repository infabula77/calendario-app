<?php 
/*
$host = '89.46.111.49';  // Host del database
$dbname = 'Sql1127567_1' ;  // Nome del database
$username = 'Sql1127567';  // Nome utente del database
$password = 'NNTyDJr*++J!8kB';  // Password del database

// Creazione della connessione
$conn = new mysqli($host, $username, $password, $dbname);*/

$conn = new mysqli('localhost', 'root', '', 'calendario_app');
$conn->set_charset('utf8mb4');


// Controllo della connessione
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
} ?>