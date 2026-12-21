<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use MongoDB\Client;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'app.env' => 'testing',
            'database.connections.mongodb.database' => 'ips_almavida_testing',
        ]);
        DB::purge('mongodb');
        $connection = config('database.connections.mongodb');
        $database = (new Client($connection['dsn']))->selectDatabase($connection['database']);

        foreach ([
            'usuarios',
            'users',
            'empresas',
            'pacientes',
            'citas',
            'personal_access_tokens',
        ] as $collection) {
            $database->dropCollection($collection);
        }

        $this->seed(\Database\Seeders\MongoDatabaseSeeder::class);
    }
}
