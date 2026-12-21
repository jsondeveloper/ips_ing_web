<?php

session_start();

if(!isset($_SESSION['usuario'])){

$scriptName = $_SERVER['SCRIPT_NAME'] ?? '';
$frontendPosition = strpos($scriptName, '/frontend/');
$basePath = $frontendPosition === false
    ? rtrim(str_replace('\\', '/', dirname($scriptName)), '/') . '/frontend'
    : substr($scriptName, 0, $frontendPosition + strlen('/frontend'));

header("Location: " . $basePath . "/app/auth/login.php");

exit;

}