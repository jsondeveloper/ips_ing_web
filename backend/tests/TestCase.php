<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use MongoDB\Client;
use MongoDB\Driver\Exception\ConnectionTimeoutException;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    private const TEST_DATABASE = 'ips_almavida_testing';

    private const COLLECTIONS = [
        'usuarios',
        'users',
        'empresas',
        'pacientes',
        'citas',
        'personal_access_tokens',
    ];

    protected function setUp(): void
    {
        parent::setUp();

        // Las pruebas borran colecciones: usan su propio servidor (MONGODB_TEST_URI),
        // nunca el de la aplicación (MONGODB_URI).
        $uri = env('MONGODB_TEST_URI', 'mongodb://127.0.0.1:27017');

        config([
            'app.env' => 'testing',
            'database.connections.mongodb.dsn' => $uri,
            'database.connections.mongodb.database' => self::TEST_DATABASE,
        ]);
        DB::purge('mongodb');

        $this->resetDatabase($uri);
        $this->seed(\Database\Seeders\MongoDatabaseSeeder::class);
    }

    private function resetDatabase(string $uri): void
    {
        $database = (new Client($uri))->selectDatabase(self::TEST_DATABASE);

        try {
            foreach (self::COLLECTIONS as $collection) {
                $database->dropCollection($collection);
            }
        } catch (ConnectionTimeoutException $exception) {
            throw new RuntimeException(
                'No hay conexión con el MongoDB de pruebas. Con Docker: "docker compose up -d". '
                .'Sin Docker: inicie MongoDB en 127.0.0.1:27017 o defina MONGODB_TEST_URI.',
                previous: $exception,
            );
        }
    }
}
