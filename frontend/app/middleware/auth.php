<?php

require_once __DIR__ . '/session.php';
require_once __DIR__ . '/../services/ApiException.php';

iniciarSesion();

if (!isset($_SESSION['usuario'], $_SESSION['api_token'])) {
    header('Location: /login');
    exit;
}

// Las vistas solo leen la sesión: liberar el bloqueo antes de llamar a la API.
session_write_close();

// Errores de la API al construir una vista.
set_exception_handler(function (Throwable $error): void {
    if ($error instanceof ApiException && $error->status === 401) {
        cerrarSesion();
        header('Location: /login');
        return;
    }

    error_log((string) $error);
    $noEncontrado = $error instanceof ApiException && $error->status === 404;
    http_response_code($noEncontrado ? 404 : 502);
    echo '<div role="alert" style="font-family:system-ui;padding:1rem">'
        . ($noEncontrado
            ? 'El registro solicitado no existe.'
            : 'No fue posible consultar la información. Intente de nuevo en unos segundos.')
        . '</div>';
});
