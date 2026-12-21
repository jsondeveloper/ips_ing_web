<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use MongoDB\Client;

class MongoDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $connection = config('database.connections.mongodb');
        $database = (new Client($connection['dsn']))->selectDatabase($connection['database']);

        $database->selectCollection('usuarios')->createIndex(
            ['email' => 1],
            ['unique' => true, 'name' => 'usuarios_email_unique']
        );
        $database->selectCollection('empresas')->createIndex(
            ['nit' => 1],
            [
                'unique' => true,
                'name' => 'empresas_nit_unique',
                'partialFilterExpression' => ['nit' => ['$type' => 'string']],
            ]
        );
        $database->selectCollection('pacientes')->createIndex(
            ['numero_documento' => 1],
            [
                'unique' => true,
                'name' => 'pacientes_documento_unique',
                'partialFilterExpression' => ['numero_documento' => ['$type' => 'string']],
            ]
        );
        $database->selectCollection('pacientes')->createIndex(['empresa_id' => 1]);
        $database->selectCollection('citas')->createIndex(['paciente_id' => 1, 'fecha_cita' => 1]);
        $database->selectCollection('citas')->createIndex(
            ['demo_key' => 1],
            ['unique' => true, 'sparse' => true, 'name' => 'citas_demo_key_unique']
        );
        $database->selectCollection('personal_access_tokens')->createIndex(
            ['token' => 1],
            ['unique' => true, 'name' => 'personal_access_tokens_token_unique']
        );
    }
}
