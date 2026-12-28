<?php

/**
 * Crea la sesión web a partir del token que el navegador obtuvo en POST /api/login.
 * El frontend nunca consulta usuarios ni verifica contraseñas.
 */
require_once __DIR__ . '/../middleware/session.php';
require_once __DIR__ . '/../models/Usuario.php';

$token = $_POST['token'] ?? '';

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !is_string($token) || $token === '') {
    header('Location: /login');
    exit;
}

try {
    $usuario = (new Usuario($token))->actual();
} catch (ApiException $error) {
    error_log('Inicio de sesión rechazado: ' . $error->getMessage());
    header('Location: /login');
    exit;
}

iniciarSesion();
session_regenerate_id(true);
$_SESSION['usuario'] = $usuario['nombre'] ?? '';
$_SESSION['api_token'] = $token;

header('Location: /');
