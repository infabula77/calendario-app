<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Config
$dryRun = false; // ← METTI A false PER APPLICARE DAVVERO
$baseUrl = '../uploads'; // ← mantiene
$baseDir = realpath(__DIR__ . '/uploads'); // ← cartella locale dei file originali


// Connessione DB
include('include/db.php');
$mysqli = $conn;

// Inizio transazione
$mysqli->begin_transaction();

try {
    $query = "SELECT entry_id, client_id, file FROM cs_entries WHERE file IS NOT NULL AND file != '' AND file != '0'";
    $result = $mysqli->query($query);

    while ($row = $result->fetch_assoc()) {
        $entryId = $row['entry_id'];
        $clientId = $row['client_id'];
        $fileList = explode(',', $row['file']);
        $newFiles = [];

      foreach ($fileList as $file) {
    $file = trim($file);
    if (!$file) continue;

    $filePath = "$baseDir/$file";
    $basename = basename($file);
    $newDir = "$baseDir/client_$clientId/$entryId";
    $newPath = "$newDir/$basename";

    if (!is_dir($newDir)) {
        if (!$dryRun) mkdir($newDir, 0777, true);
        else echo "📁 mkdir: $newDir<br>";
    }

    if (!$dryRun) {
        if (!file_exists($filePath)) {
            echo "⚠️ File non trovato: $file<br>";
            continue;
        }

        if (rename($filePath, $newPath)) {
            $newFiles[] = $basename;
        } else {
            throw new Exception("❌ Impossibile spostare $filePath");
        }
    } else {
        echo "➡️ Sposterebbe: $file → $newPath<br>";
        $newFiles[] = $basename;
    }
}


        // Aggiorna solo se ci sono file effettivi
        if (!empty($newFiles)) {
            $newFilesStr = implode(',', $newFiles);

            if ($dryRun) {
                echo "📝 Aggiornerebbe DB per post $entryId: $newFilesStr<br>";
            } else {
                $stmt = $mysqli->prepare("UPDATE cs_entries SET file = ? WHERE entry_id = ?");
                $stmt->bind_param("si", $newFilesStr, $entryId);
                $stmt->execute();
            }
        }
    }

    if ($dryRun) {
        echo "✅ DRY RUN COMPLETATO. Nessuna modifica eseguita.<br>";
        $mysqli->rollback();
    } else {
        $mysqli->commit();
        echo "✅ TUTTO OK. Modifiche salvate.<br>";
    }

} catch (Exception $e) {
    $mysqli->rollback();
    echo "❌ ERRORE: " . $e->getMessage() . "<br>";
}
