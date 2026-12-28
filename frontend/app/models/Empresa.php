<?php

require_once __DIR__ . '/../services/ApiClient.php';

/** Acceso de solo lectura a las empresas a través de la API REST. */
class Empresa
{
    private ApiClient $api;

    public function __construct(?ApiClient $api = null)
    {
        $this->api = $api ?? ApiClient::fromSession();
    }

    /** Empresas ordenadas por nombre; cada una incluye cantidad_empleados. */
    public function listar(): array
    {
        return $this->api->get('empresas');
    }

    public function obtener(string $id): array
    {
        return $this->api->get('empresas/' . rawurlencode($id));
    }
}
