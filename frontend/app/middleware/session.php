<?php

/** Inicia la sesión con una cookie inaccesible desde JavaScript. */
function iniciarSesion(): void
{
    session_set_cookie_params(['path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
}

function cerrarSesion(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        iniciarSesion();
    }
    $_SESSION = [];
    session_destroy();
}
