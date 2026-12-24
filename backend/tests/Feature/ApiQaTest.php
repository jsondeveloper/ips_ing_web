<?php

namespace Tests\Feature;

use App\Models\Cita;
use App\Models\Empresa;
use App\Models\Paciente;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Suite de pruebas de validación (Actividad 5 - QA).
 *
 * Cubre autenticación, autorización por token, CRUD completo de los tres
 * recursos, reglas de validación, códigos HTTP de error y efectos en cascada.
 */
class ApiQaTest extends TestCase
{
    private const NON_EXISTENT_ID = '507f1f77bcf86cd799439011';

    public function test_all_protected_endpoints_require_authentication(): void
    {
        $endpoints = [
            ['GET', '/api/empresas'],
            ['POST', '/api/empresas'],
            ['GET', '/api/empresas/'.self::NON_EXISTENT_ID],
            ['PATCH', '/api/empresas/'.self::NON_EXISTENT_ID],
            ['DELETE', '/api/empresas/'.self::NON_EXISTENT_ID],
            ['GET', '/api/pacientes'],
            ['POST', '/api/pacientes'],
            ['PATCH', '/api/pacientes/'.self::NON_EXISTENT_ID],
            ['DELETE', '/api/pacientes/'.self::NON_EXISTENT_ID],
            ['GET', '/api/citas'],
            ['POST', '/api/citas'],
            ['PUT', '/api/citas/'.self::NON_EXISTENT_ID],
            ['DELETE', '/api/citas/'.self::NON_EXISTENT_ID],
            ['POST', '/api/logout'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $this->json($method, $uri)
                ->assertUnauthorized()
                ->assertJsonPath('error.code', 'UNAUTHENTICATED');
        }
    }

    public function test_invalid_bearer_token_is_rejected(): void
    {
        $this->withToken('token-invalido-de-prueba')
            ->getJson('/api/empresas')
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');
    }

    public function test_api_errors_are_json_even_without_accept_header(): void
    {
        $this->get('/api/empresas')
            ->assertUnauthorized()
            ->assertHeader('Content-Type', 'application/json')
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');
    }

    public function test_login_validation_errors_return_structured_400(): void
    {
        $this->postJson('/api/login', [])
            ->assertStatus(400)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['code', 'message', 'details' => ['email', 'password']]]);

        $this->postJson('/api/login', [
            'email' => 'no-es-un-correo',
            'password' => '123456',
        ])
            ->assertStatus(400)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['details' => ['email']]]);
    }

    public function test_empresa_full_crud_and_patient_count(): void
    {
        $token = $this->createToken();

        $created = $this->withToken($token)->postJson('/api/empresas', [
            'nombre' => 'Empresa QA',
            'nit' => 'QA-001',
            'direccion' => 'Calle 1 # 2-3',
            'telefono' => '6015550100',
        ])->assertCreated()
            ->assertJsonPath('data.nombre', 'Empresa QA')
            ->assertJsonPath('data.cantidad_empleados', 0);

        $empresaId = $created->json('data.id');

        $this->withToken($token)->getJson("/api/empresas/{$empresaId}")
            ->assertOk()
            ->assertJsonPath('data.nit', 'QA-001');

        $this->withToken($token)->getJson('/api/empresas')
            ->assertOk()
            ->assertJsonFragment(['id' => $empresaId, 'nombre' => 'Empresa QA']);

        $this->withToken($token)->patchJson("/api/empresas/{$empresaId}", [
            'telefono' => '6015559999',
        ])->assertOk()
            ->assertJsonPath('data.telefono', '6015559999')
            ->assertJsonPath('data.nombre', 'Empresa QA');

        $this->withToken($token)->putJson("/api/empresas/{$empresaId}", [
            'nombre' => 'Empresa QA Actualizada',
            'nit' => 'QA-002',
            'direccion' => 'Carrera 4 # 5-6',
            'telefono' => '6015550000',
        ])->assertOk()
            ->assertJsonPath('data.nombre', 'Empresa QA Actualizada')
            ->assertJsonPath('data.nit', 'QA-002')
            ->assertJsonPath('data.direccion', 'Carrera 4 # 5-6');

        $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente de Empresa QA',
            'numero_documento' => 'QA-EMP-001',
            'empresa_id' => $empresaId,
        ])->assertCreated();

        $this->withToken($token)->getJson("/api/empresas/{$empresaId}")
            ->assertOk()
            ->assertJsonPath('data.cantidad_empleados', 1);

        $this->withToken($token)->deleteJson("/api/empresas/{$empresaId}")
            ->assertNoContent();

        $this->withToken($token)->getJson("/api/empresas/{$empresaId}")
            ->assertNotFound()
            ->assertJsonPath('error.code', 'NOT_FOUND');

        $paciente = Paciente::where('numero_documento', 'QA-EMP-001')->firstOrFail();
        $this->assertNull($paciente->empresa_id);
    }

    public function test_paciente_crud_and_validation_rules(): void
    {
        $token = $this->createToken();
        $empresaId = $this->createEmpresa($token);

        $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => '',
        ])->assertStatus(400)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['details' => ['nombre_completo']]]);

        $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente Empresa Inexistente',
            'empresa_id' => self::NON_EXISTENT_ID,
        ])->assertStatus(400)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['details' => ['empresa_id']]]);

        $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente Fecha Futura',
            'fecha_nacimiento' => now()->addDay()->format('Y-m-d'),
        ])->assertStatus(400)
            ->assertJsonStructure(['error' => ['details' => ['fecha_nacimiento']]]);

        $created = $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente QA',
            'tipo_documento' => 'CC',
            'numero_documento' => 'QA-PAC-001',
            'empresa_id' => $empresaId,
            'direccion' => 'Calle 10 # 20-30',
            'telefono' => '6015550101',
            'celular' => '3105550101',
            'fecha_nacimiento' => '1990-05-10',
            'edad' => 36,
            'eps' => 'Sura',
            'contacto_emergencia' => 'Contacto QA',
            'parentesco' => 'Hermana',
        ])->assertCreated()
            ->assertJsonPath('data.nombre_completo', 'Paciente QA')
            ->assertJsonPath('data.empresa', 'Empresa QA')
            ->assertJsonPath('data.eps', 'Sura');

        $pacienteId = $created->json('data.id');

        $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente Documento Duplicado',
            'numero_documento' => 'QA-PAC-001',
        ])->assertStatus(400)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['details' => ['numero_documento']]]);

        $this->withToken($token)->getJson("/api/pacientes/{$pacienteId}")
            ->assertOk()
            ->assertJsonPath('data.numero_documento', 'QA-PAC-001')
            ->assertJsonPath('data.empresa', 'Empresa QA');

        $this->withToken($token)->getJson('/api/pacientes')
            ->assertOk()
            ->assertJsonFragment(['id' => $pacienteId, 'empresa' => 'Empresa QA']);

        $this->withToken($token)->patchJson("/api/pacientes/{$pacienteId}", [
            'eps' => 'Nueva EPS',
            'edad' => 37,
        ])->assertOk()
            ->assertJsonPath('data.eps', 'Nueva EPS')
            ->assertJsonPath('data.edad', 37)
            ->assertJsonPath('data.nombre_completo', 'Paciente QA');

        $this->withToken($token)->deleteJson("/api/pacientes/{$pacienteId}")
            ->assertNoContent();

        $this->withToken($token)->getJson("/api/pacientes/{$pacienteId}")
            ->assertNotFound()
            ->assertJsonPath('error.code', 'NOT_FOUND');
    }

    public function test_cita_crud_validation_and_cascade_delete(): void
    {
        $token = $this->createToken();
        $empresaId = $this->createEmpresa($token);
        $pacienteId = $this->createPaciente($token, $empresaId, 'QA-CIT-001');

        $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => self::NON_EXISTENT_ID,
            'tipo_examen' => 'Sangre',
            'fecha_cita' => '2027-01-15T10:00:00',
        ])->assertStatus(400)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['details' => ['paciente_id']]]);

        $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => $pacienteId,
            'tipo_examen' => 'Sangre',
            'fecha_cita' => 'fecha-invalida',
        ])->assertStatus(400)
            ->assertJsonStructure(['error' => ['details' => ['fecha_cita']]]);

        $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => $pacienteId,
            'fecha_cita' => '2027-01-15T10:00:00',
        ])->assertStatus(400)
            ->assertJsonStructure(['error' => ['details' => ['tipo_examen']]]);

        $created = $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => $pacienteId,
            'tipo_examen' => 'Sangre',
            'fecha_cita' => '2027-01-15T10:00:00',
        ])->assertCreated()
            ->assertJsonPath('data.nombre_completo', 'Paciente QA')
            ->assertJsonPath('data.empresa', 'Empresa QA')
            ->assertJsonPath('data.tipo_examen', 'Sangre');

        $citaId = $created->json('data.id');

        $this->withToken($token)->getJson('/api/citas')
            ->assertOk()
            ->assertJsonFragment(['id' => $citaId, 'tipo_examen' => 'Sangre']);

        $this->withToken($token)->putJson("/api/citas/{$citaId}", [
            'paciente_id' => $pacienteId,
            'tipo_examen' => 'Orina',
            'fecha_cita' => '2027-01-15T11:00:00',
        ])->assertOk()
            ->assertJsonPath('data.tipo_examen', 'Orina')
            ->assertJsonPath('data.fecha_cita', '2027-01-15 11:00:00');

        $this->withToken($token)->patchJson("/api/citas/{$citaId}", [
            'tipo_examen' => 'Ultrasonido',
        ])->assertOk()
            ->assertJsonPath('data.tipo_examen', 'Ultrasonido');

        $this->withToken($token)->deleteJson("/api/citas/{$citaId}")
            ->assertNoContent();

        $this->withToken($token)->getJson("/api/citas/{$citaId}")
            ->assertNotFound()
            ->assertJsonPath('error.code', 'NOT_FOUND');

        $segundaCita = $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => $pacienteId,
            'tipo_examen' => 'Rayos X',
            'fecha_cita' => '2027-02-20T09:00:00',
        ])->assertCreated()->json('data.id');

        $this->withToken($token)->deleteJson("/api/pacientes/{$pacienteId}")
            ->assertNoContent();

        $this->assertNull(Cita::find($segundaCita));
    }

    public function test_missing_resources_return_404_with_error_code(): void
    {
        $token = $this->createToken();

        foreach (['/api/empresas', '/api/pacientes', '/api/citas'] as $resource) {
            $this->withToken($token)->getJson("{$resource}/".self::NON_EXISTENT_ID)
                ->assertNotFound()
                ->assertJsonPath('error.code', 'NOT_FOUND');

            $this->withToken($token)->deleteJson("{$resource}/".self::NON_EXISTENT_ID)
                ->assertNotFound()
                ->assertJsonPath('error.code', 'NOT_FOUND');
        }
    }

    public function test_unsupported_http_methods_return_405(): void
    {
        $token = $this->createToken();

        $this->withToken($token)->deleteJson('/api/empresas')
            ->assertStatus(405)
            ->assertJsonPath('error.code', 'METHOD_NOT_ALLOWED');

        $this->withToken($token)->putJson('/api/citas', [])
            ->assertStatus(405)
            ->assertJsonPath('error.code', 'METHOD_NOT_ALLOWED');
    }

    public function test_duplicate_empresa_nit_returns_controlled_conflict(): void
    {
        $token = $this->createToken();

        $payload = [
            'nombre' => 'Empresa NIT Duplicado',
            'nit' => 'QA-DUP-001',
        ];

        $this->withToken($token)->postJson('/api/empresas', $payload)->assertCreated();

        $response = $this->withToken($token)->postJson('/api/empresas', [
            'nombre' => 'Empresa NIT Duplicado 2',
            'nit' => 'QA-DUP-001',
        ]);

        $response->assertStatus(409)
            ->assertJsonPath('error.code', 'DATA_CONFLICT');
    }

    public function test_logout_revokes_only_the_current_token(): void
    {
        $user = $this->createUser();
        $tokenUno = $user->createToken('qa-session-1')->plainTextToken;
        $tokenDos = $user->createToken('qa-session-2')->plainTextToken;

        $this->withToken($tokenUno)->postJson('/api/logout')
            ->assertNoContent();

        $this->app['auth']->forgetGuards();

        $this->withToken($tokenUno)->getJson('/api/empresas')
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');

        $this->withToken($tokenDos)->getJson('/api/empresas')
            ->assertOk();

        $this->assertSame(1, $user->tokens()->count());
    }

    public function test_expediente_y_relaciones_mantienen_integridad_en_eliminacion(): void
    {
        $token = $this->createToken();
        $empresaId = $this->createEmpresa($token);
        $pacienteId = $this->createPaciente($token, $empresaId, 'QA-INT-001');

        $this->withToken($token)->postJson('/api/citas', [
            'paciente_id' => $pacienteId,
            'tipo_examen' => 'Electrocardiograma',
            'fecha_cita' => '2027-03-10T08:00:00',
        ])->assertCreated();

        $this->assertSame(1, Cita::where('paciente_id', $pacienteId)->count());

        $this->withToken($token)->deleteJson("/api/empresas/{$empresaId}")
            ->assertNoContent();

        $paciente = Paciente::find($pacienteId);
        $this->assertNotNull($paciente);
        $this->assertNull($paciente->empresa_id);
        $this->assertSame(1, Cita::where('paciente_id', $pacienteId)->count());

        $this->assertNull(Empresa::find($empresaId));
    }

    private function createUser(string $email = 'qa.suite@example.test'): User
    {
        return User::create([
            'nombre' => 'QA Suite',
            'email' => $email,
            'password' => Hash::make('QaSuite2026!'),
        ]);
    }

    private function createToken(): string
    {
        return $this->createUser()->createToken('qa-suite')->plainTextToken;
    }

    private function createEmpresa(string $token): string
    {
        return $this->withToken($token)->postJson('/api/empresas', [
            'nombre' => 'Empresa QA',
            'nit' => 'QA-EMP-'.uniqid(),
            'direccion' => 'Bogotá D.C.',
            'telefono' => '6015550100',
        ])->assertCreated()->json('data.id');
    }

    private function createPaciente(string $token, string $empresaId, string $documento): string
    {
        return $this->withToken($token)->postJson('/api/pacientes', [
            'nombre_completo' => 'Paciente QA',
            'tipo_documento' => 'CC',
            'numero_documento' => $documento,
            'empresa_id' => $empresaId,
            'edad' => 30,
            'eps' => 'Sura',
        ])->assertCreated()->json('data.id');
    }
}
