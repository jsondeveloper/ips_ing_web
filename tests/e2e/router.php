<?php

/**
 * Router para ejecutar la aplicación con el servidor embebido de PHP.
 * Reproduce las reglas principales de .htaccess para pruebas locales de QA:
 *   PHP_CLI_SERVER_WORKERS=4 API_BASE_URL=http://127.0.0.1:8080/api \
 *     php -S 127.0.0.1:8080 -t . tests/e2e/router.php
 *
 * El frontend llama a la API por HTTP, por eso se necesitan varios procesos. En
 * Windows (sin PHP_CLI_SERVER_WORKERS) levante un segundo servidor en otro puerto
 * y apunte API_BASE_URL a él.
 */

$docRoot = realpath(dirname(__DIR__, 2));
$uri = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');

// Denegar archivos ocultos y rutas privadas equivalentes a .htaccess.
if (preg_match('#(^|/)\.#', $uri) || str_starts_with($uri, '/backend/') || str_starts_with($uri, '/backend') && $uri !== '/backend' || str_starts_with($uri, '/frontend/app/services/')) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}

$target = null;
$cleanUri = rtrim($uri, '/');
if ($cleanUri === '') {
    $cleanUri = '/';
}

$simpleRoutes = [
    '/' => '/frontend/index.php',
    '/login' => '/frontend/app/auth/login.php',
    '/register' => '/frontend/app/auth/register.php',
    '/logout' => '/frontend/app/auth/logout.php',
];

if (isset($simpleRoutes[$cleanUri])) {
    $target = $docRoot.$simpleRoutes[$cleanUri];
} elseif ($cleanUri === '/auth/login') {
    $_GET['accion'] = 'login';
    $target = $docRoot.'/frontend/app/controllers/AuthController.php';
} elseif ($cleanUri === '/api' || str_starts_with($cleanUri, '/api/')) {
    $target = $docRoot.'/api/index.php';
} else {
    $candidate = realpath($docRoot.$uri);
    if ($candidate === false || !is_file($candidate) || !str_starts_with($candidate, $docRoot)) {
        http_response_code(404);
        echo 'Not Found';
        return true;
    }

    if (strtolower(pathinfo($candidate, PATHINFO_EXTENSION)) !== 'php') {
        return false;
    }

    $target = $candidate;
}

chdir(dirname($target));
require $target;
return true;
