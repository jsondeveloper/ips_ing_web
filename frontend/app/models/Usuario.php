<?php

require_once __DIR__ . '/../services/ApiClient.php';

/** Operaciones sobre el usuario dueño de un token de la API. */
class Usuario
{
    private ApiClient $api;

    public function __construct(string $token)
    {
        $this->api = new ApiClient($token);
    }

    public function actual(): array
    {
        return $this->api->get('user');
    }

    public function cerrarSesion(): void
    {
        $this->api->post('logout');
    }
}
