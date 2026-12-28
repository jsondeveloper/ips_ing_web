<?php

/**
 * Router para ejecutar la aplicación con el servidor embebido de PHP.
 * Reproduce las reglas de .htaccess para pruebas locales de QA. Antes hay que
 * compilar la interfaz (npm run build en frontend/):
 *   php -S 127.0.0.1:8080 -t . tests/e2e/router.php
 */

$docRoot = dirname(__DIR__, 2);
$uri = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');

if ($uri === '/api' || str_starts_with($uri, '/api/')) {
    require $docRoot.'/api/index.php';

    return true;
}

$dist = realpath($docRoot.'/frontend/dist');
if ($dist === false) {
    http_response_code(503);
    echo 'Falta compilar la interfaz: cd frontend && npm ci && npm run build';

    return true;
}

$file = realpath($dist.$uri);
if ($file === false || ! is_file($file) || ! str_starts_with($file, $dist.DIRECTORY_SEPARATOR)) {
    $file = $dist.DIRECTORY_SEPARATOR.'index.html';
}

$types = [
    'html' => 'text/html; charset=UTF-8',
    'js' => 'text/javascript',
    'css' => 'text/css',
    'png' => 'image/png',
    'woff' => 'font/woff',
    'woff2' => 'font/woff2',
];
header('Content-Type: '.($types[strtolower(pathinfo($file, PATHINFO_EXTENSION))] ?? 'application/octet-stream'));
readfile($file);

return true;
