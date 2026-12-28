<?php

namespace Tests\Feature;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

/** En Cloud Run las peticiones llegan a través del proxy de Google. */
class TrustedProxyTest extends TestCase
{
    protected function tearDown(): void
    {
        unset($_SERVER['TRUSTED_PROXIES']);

        parent::tearDown();
    }

    public function test_uses_the_client_address_appended_by_the_proxy(): void
    {
        // La variable se lee al arrancar la aplicación, así que hay que arrancarla de nuevo.
        $_SERVER['TRUSTED_PROXIES'] = '*';
        $this->refreshApplication();

        // El primer valor lo puede inventar el cliente; el último lo añade el proxy.
        $this->probe(['X-Forwarded-For' => '1.2.3.4, 203.0.113.7', 'X-Forwarded-Proto' => 'https'])
            ->assertExactJson(['ip' => '203.0.113.7', 'secure' => true]);
    }

    public function test_ignores_forwarded_headers_without_a_trusted_proxy(): void
    {
        $this->probe(['X-Forwarded-For' => '203.0.113.7', 'X-Forwarded-Proto' => 'https'])
            ->assertExactJson(['ip' => '127.0.0.1', 'secure' => false]);
    }

    private function probe(array $headers)
    {
        Route::get('/_prueba/cliente', fn (Request $request) => [
            'ip' => $request->ip(),
            'secure' => $request->isSecure(),
        ]);

        return $this->getJson('/_prueba/cliente', $headers)->assertOk();
    }
}
