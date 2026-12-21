<?php

namespace Tests\Feature;

use App\Models\Empresa;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ApiTest extends TestCase
{
    public function test_api_rejects_requests_without_a_bearer_token(): void
    {
        $this->getJson('/api/empresas')
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');
    }

    public function test_login_issues_a_sanctum_token_and_rejects_bad_credentials(): void
    {
        $this->createUser();

        $this->postJson('/api/login', [
            'email' => 'qa@example.test',
            'password' => 'correct-password',
        ])->assertOk()
            ->assertJsonStructure(['token', 'data' => ['id', 'nombre', 'email']]);

        $this->postJson('/api/login', [
            'email' => 'qa@example.test',
            'password' => 'incorrect-password',
        ])->assertUnauthorized()
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');
    }

    public function test_login_accepts_php_registration_hashes_from_the_usuarios_collection(): void
    {
        $password = 'registration-password';
        DB::connection('mongodb')->table('usuarios')->insert([
            'nombre' => 'PHP Registration QA',
            'email' => 'php-registration@example.test',
            'password' => password_hash($password, PASSWORD_DEFAULT),
        ]);

        $this->postJson('/api/login', [
            'email' => 'php-registration@example.test',
            'password' => $password,
        ])->assertOk()
            ->assertJsonStructure(['token', 'data' => ['id', 'nombre', 'email']]);
    }

    public function test_authenticated_user_can_manage_related_records(): void
    {
        $token = $this->createUser()->createToken('feature-test')->plainTextToken;

        $empresaResponse = $this->withToken($token)->postJson('/api/empresas', [
            'nombre' => 'Empresa QA',
            'nit' => 'QA-100',
        ])->assertCreated()
            ->assertJsonPath('data.nombre', 'Empresa QA');
        $empresaId = $empresaResponse->json('data.id');

        $pacienteResponse = $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente QA',
            'numero_documento' => 'QA-200',
            'empresa_id' => $empresaId,
        ])->assertCreated()
            ->assertJsonPath('data.empresa', 'Empresa QA');
        $pacienteId = $pacienteResponse->json('data.id');

        $citaResponse = $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => $pacienteId,
            'tipo_examen' => 'Sangre',
            'fecha_cita' => '2027-01-15T10:00:00',
        ])->assertCreated()
            ->assertJsonPath('data.nombre_completo', 'Paciente QA')
            ->assertJsonPath('data.empresa', 'Empresa QA');
        $citaId = $citaResponse->json('data.id');

        $this->withToken($token)->getJson('/api/empresas')
            ->assertOk()
            ->assertJsonFragment([
                'id' => $empresaId,
                'cantidad_empleados' => 1,
            ]);
        $this->withToken($token)->getJson('/api/pacientes')
            ->assertOk()
            ->assertJsonFragment([
                'id' => $pacienteId,
                'empresa' => 'Empresa QA',
            ]);
        $this->withToken($token)->getJson('/api/citas')
            ->assertOk()
            ->assertJsonFragment([
                'id' => $citaId,
                'nombre_completo' => 'Paciente QA',
                'empresa' => 'Empresa QA',
            ]);

        $this->withToken($token)->patchJson("/api/pacientes/{$pacienteId}", [
            'eps' => 'Sura',
        ])->assertOk()
            ->assertJsonPath('data.eps', 'Sura');

        $this->withToken($token)->deleteJson("/api/citas/{$citaId}")
            ->assertNoContent();
        $this->withToken($token)->deleteJson("/api/pacientes/{$pacienteId}")
            ->assertNoContent();
        $this->withToken($token)->deleteJson("/api/empresas/{$empresaId}")
            ->assertNoContent();
    }

    public function test_validation_and_missing_resources_return_expected_errors(): void
    {
        $token = $this->createUser()->createToken('feature-test')->plainTextToken;

        $this->withToken($token)->postJson('/api/empresas', [
            'nombre' => '',
        ])->assertBadRequest()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['details' => ['nombre']]]);

        $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => 99999,
            'tipo_examen' => 'Sangre',
            'fecha_cita' => '2027-01-15T10:00:00',
        ])->assertBadRequest()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR');

        $this->withToken($token)->getJson('/api/empresas/507f1f77bcf86cd799439011')
            ->assertNotFound()
            ->assertJsonPath('error.code', 'NOT_FOUND');
    }

    private function createUser(): User
    {
        return User::create([
            'nombre' => 'QA User',
            'email' => 'qa@example.test',
            'password' => Hash::make('correct-password'),
        ]);
    }
}
