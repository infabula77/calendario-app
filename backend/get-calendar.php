<?php
// ✅ HEADER CORS PER SVILUPPO LOCALE
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Content-Type: application/json');

// ✅ GESTIONE PRE-FLIGHT OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

function fix_encoding($text)
{
    return mb_convert_encoding($text, 'UTF-8', 'ISO-8859-1');
}

include('include/db.php');

// ✅ Per test: leggi input JSON
$data = json_decode(file_get_contents('php://input'), true);

$month = $data['month'] ?? null;
$year = $data['year'] ?? null;
$clientId = $data['client_id'] ?? null;

session_start();

$output = [];
$output['status'] = "ok";

// Estrazione degli anni per il select

$anni = [];
$anno_corrente = date("Y");
$anni["primo"] = $anno_corrente - 1;
$anni["ultimo"] = $anno_corrente + 1;

$stmt = $conn->prepare("SELECT 
                                MIN(YEAR(date)) AS min_year,
                                MAX(YEAR(date)) AS max_year
                                FROM cs_entries
                                WHERE client_id = ? AND date IS NOT NULL;");
$stmt->bind_param("i", $clientId);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $min_year = $row["min_year"] - 1;
    $max_year = $row["max_year"] + 1;

    $anni["primo"] = $min_year;
    $anni["ultimo"] = $max_year;

}

$mese_reale = $month + 1;

// Primo giorno del mese
$firstDay = new DateTime("$year-$mese_reale-01");
if ($firstDay->format('N') !== '1') {
    $firstDay->modify('last monday');
}
$firstDayStr = $firstDay->format('Y-m-d'); // STRINGA

// Ultimo giorno del mese
$lastDay = new DateTime("$year-$mese_reale-01");
$lastDay->modify("last day of this month");
if ($lastDay->format('N') !== '7') {
    $lastDay->modify('next sunday');
}
$lastDayStr = $lastDay->format('Y-m-d'); // STRINGA

// Salva anche gli oggetti se vuoi
$anni["primo_giorno"] = $firstDayStr;
$anni["ultimo_giorno"] = $lastDayStr;
$output["anni"] = $anni;

// ✅ QUERY CORRETTA
$stmt = $conn->prepare("SELECT * FROM cs_entries WHERE client_id = ? AND (date IS NULL OR (date BETWEEN ? AND ?)) ORDER BY date, ordine;");
$stmt->bind_param("iss", $clientId, $firstDayStr, $lastDayStr);
$stmt->execute();
$result = $stmt->get_result();

$entry = [];


$entry = [];

while ($row = $result->fetch_assoc()) {

    $post = [];
    $post["id"] = $row["entry_id"];
    $post["date"] = $row["date"];
    $post["time"] = $row["time"];
    $post["title"] = fix_encoding($row["title"]);
    $post["copy"] = fix_encoding($row["copy"]);
    $post["file"] = $row["file"];
    $post["type"] = $row["type"];
    $post["facebook"] = $row["facebook"];
    $post["instagram"] = $row["instagram"];
    $post["instagram_story"] = $row["instagram_story"];
    $post["youtube"] = $row["youtube"];
    $post["linkedin"] = $row["linkedin"];
    $post["approved"] = $row["approved"];
    $post["published"] = $row["published"];
    $allocatore = is_null($row["date"]) ? "null" : $row["date"];

    $entry[$allocatore][] = $post;



}

$output["post"] = $entry;

// ✅ Debug
/*
echo json_encode([
  "status" => "ok",
  "received" => [
    "month" => $month,
    "year" => $year,
    "client_id" => $clientId
  ]
]);*/

echo json_encode($output, JSON_UNESCAPED_UNICODE);

