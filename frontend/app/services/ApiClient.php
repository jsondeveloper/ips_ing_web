<?php

require_once __DIR__ . '/ApiException.php';

/**
 * Única puerta de acceso del frontend a los datos: consume la API REST del backend.
 *
 * La URL base se toma de API_BASE_URL. Por defecto apunta al Apache del mismo
 * contenedor. No se deduce del encabezado Host de la petición, porque eso
 * permitiría enviar el token a un servidor ajeno.
 */
class ApiClient
{
    private const DEFAULT_BASE_URL = 'http://127.0.0.1/api';

    private string $baseUrl;

    public function __construct(private ?string $token = null, ?string $baseUrl = null)
    {
        $this->baseUrl = rtrim($baseUrl ?: (getenv('API_BASE_URL') ?: self::DEFAULT_BASE_URL), '/');
    }

    /** Cliente autenticado con el token guardado en la sesión del usuario. */
    public static function fromSession(): self
    {
        return new self($_SESSION['api_token'] ?? null);
    }

    /** Devuelve el contenido de "data" de un recurso. */
    public function get(string $path): array
    {
        return $this->request('GET', $path)['data'] ?? [];
    }

    public function post(string $path): void
    {
        $this->request('POST', $path);
    }

    private function request(string $method, string $path): array
    {
        $headers = ['Accept: application/json'];
        if ($this->token !== null) {
            $headers[] = 'Authorization: Bearer ' . $this->token;
        }

        $curl = curl_init($this->baseUrl . '/' . ltrim($path, '/'));
        curl_setopt_array($curl, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 30,
        ]);

        $body = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);

        if ($body === false) {
            error_log('No se pudo conectar con la API: ' . curl_error($curl));
            throw new ApiException(502, 'No se pudo conectar con la API.');
        }

        $payload = json_decode($body, true);

        if ($status < 200 || $status >= 300) {
            throw new ApiException($status, $payload['error']['message'] ?? "Error HTTP $status");
        }

        if ($status !== 204 && !is_array($payload)) {
            throw new ApiException(502, 'La API devolvió una respuesta no válida.');
        }

        return $payload ?? [];
    }
}
