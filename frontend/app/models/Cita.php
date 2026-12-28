<?php

require_once __DIR__ . '/../services/ApiClient.php';

/** Acceso de solo lectura a las citas a través de la API REST. */
class Cita
{
    private ApiClient $api;

    public function __construct(?ApiClient $api = null)
    {
        $this->api = $api ?? ApiClient::fromSession();
    }

    /** Citas de la más reciente a la más antigua, con paciente y empresa. */
    public function listar(): array
    {
        return $this->api->get('citas');
    }

    public function obtener(string $id): array
    {
        return $this->api->get('citas/' . rawurlencode($id));
    }
}
