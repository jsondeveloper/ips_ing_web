<?php

require_once __DIR__ . '/../services/ApiClient.php';

/** Acceso de solo lectura a los pacientes a través de la API REST. */
class Paciente
{
    private ApiClient $api;

    public function __construct(?ApiClient $api = null)
    {
        $this->api = $api ?? ApiClient::fromSession();
    }

    /** Pacientes ordenados por nombre; cada uno incluye el nombre de su empresa. */
    public function listar(): array
    {
        return $this->api->get('pacientes');
    }

    public function obtener(string $id): array
    {
        return $this->api->get('pacientes/' . rawurlencode($id));
    }
}
