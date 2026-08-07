<?php
$host = '127.0.0.1';
$user = 'admin';
$pass = 'admin1234*';

try {
    $pdo = new PDO("mysql:host=$host", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec("DROP DATABASE IF EXISTS agrogestor");
    $pdo->exec("CREATE DATABASE agrogestor");
    $pdo->exec("USE agrogestor");

    $sql = file_get_contents("../Doc/agrogestor_db.sql");

    // Remove DELIMITER $$
    $sql = str_replace('DELIMITER $$', '', $sql);
    $sql = str_replace('DELIMITER ;', '', $sql);
    
    // Split by $$ or ;
    // To handle triggers which end with $$, we can just explode by $$
    $parts = explode('$$', $sql);
    foreach ($parts as $part) {
        $queries = explode(';', $part);
        foreach($queries as $query) {
            $query = trim($query);
            if (!empty($query)) {
                // Wait, if a trigger contains ; inside it, it was separated by $$
                // So splitting the $$ part by ; would break the trigger!
            }
        }
    }
} catch (PDOException $e) {}
