<?php
$host = "jdevinfos.cd"; // ou l’hôte MySQL interne fourni par Nitrohost
$db   = "jdevinf1_taxeme_db";
$user = "jdevinf1_test";
$pass = "test123456789@2025";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die(json_encode(["status" => "error", "message" => $e->getMessage()]));
}
