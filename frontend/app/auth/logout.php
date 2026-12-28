<?php

require_once __DIR__ . '/../middleware/session.php';
require_once __DIR__ . '/../models/Usuario.php';

iniciarSesion();

if (isset($_SESSION['api_token'])) {
    try {
        (new Usuario($_SESSION['api_token']))->cerrarSesion();
    } catch (ApiException $error) {
        // Normal si el navegador ya revocó el token antes de llegar aquí.
        if ($error->status !== 401) {
            error_log('No se pudo revocar el token: ' . $error->getMessage());
        }
    }
}

cerrarSesion();
header('Location: /login');
