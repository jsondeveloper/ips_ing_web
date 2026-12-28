<?php

namespace Tests\Feature;

use App\Models\Cita;
use App\Models\Empresa;
use App\Models\Paciente;
use App\Models\User;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Hash;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use Tests\TestCase;

/** Endpoints que permiten al frontend trabajar sin acceder a MongoDB. */
class FrontendDecouplingTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // En Docker la caché es persistente: el límite de intentos haría fallar ejecuciones seguidas.
        $this->withoutMiddleware(ThrottleRequests::class);
    }

    public function test_register_creates_a_user_who_can_log_in(): void
    {
        $account = ['nombre' => 'Ana Pérez', 'email' => 'ana@example.test', 'password' => 'secreta123'];

        $this->postJson('/api/register', $account)
            ->assertCreated()
            ->assertJsonPath('data.email', 'ana@example.test')
            ->assertJsonMissingPath('data.password');

        $user = User::where('email', 'ana@example.test')->firstOrFail();
        $this->assertTrue(Hash::check('secreta123', $user->password));
        $this->assertNotNull($user->created_at);

        $this->postJson('/api/login', ['email' => $account['email'], 'password' => $account['password']])
            ->assertOk()
            ->assertJsonPath('data.nombre', 'Ana Pérez');
    }

    public function test_register_rejects_duplicated_and_invalid_data(): void
    {
        $account = ['nombre' => 'Ana', 'email' => 'ana@example.test', 'password' => 'secreta123'];
        $this->postJson('/api/register', $account)->assertCreated();

        $this->postJson('/api/register', $account)
            ->assertStatus(400)
            ->assertJsonPath('error.details.email.0', 'El correo ya está registrado.');

        $this->postJson('/api/register', ['nombre' => '', 'email' => 'x', 'password' => '123'])
            ->assertStatus(400)
            ->assertJsonStructure(['error' => ['details' => ['nombre', 'email', 'password']]]);
    }

    public function test_user_endpoint_returns_the_token_owner(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();

        $token = $this->tokenFor('ana@example.test');

        $this->withToken($token)->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.email', 'ana@example.test');
    }

    public function test_busy_hours_are_filtered_by_date_and_exam_and_can_exclude_one_appointment(): void
    {
        $this->getJson('/api/citas/horas-ocupadas')->assertUnauthorized();
        $token = $this->tokenFor('ana@example.test');

        $first = $this->cita('Sangre', '2027-03-10 09:00:00');
        $this->cita('Sangre', '2027-03-10 14:00:00');
        $this->cita('Orina', '2027-03-10 10:00:00');
        $this->cita('Sangre', '2027-03-11 11:00:00');

        $url = '/api/citas/horas-ocupadas?fecha=2027-03-10&tipo_examen=Sangre';

        $this->withToken($token)->getJson($url)
            ->assertOk()
            ->assertExactJson(['data' => ['09:00', '14:00']]);

        $this->withToken($token)->getJson($url.'&excluir='.$first->id)
            ->assertExactJson(['data' => ['14:00']]);

        $this->withToken($token)->getJson('/api/citas/horas-ocupadas?fecha=10-03-2027')
            ->assertStatus(400)
            ->assertJsonStructure(['error' => ['details' => ['fecha', 'tipo_examen']]]);
    }

    public function test_the_api_stamps_the_creation_date(): void
    {
        $this->assertNotNull(Empresa::create(['nombre' => 'Empresa QA'])->creado_en);
        $this->assertNotNull(Paciente::create(['nombre_completo' => 'Paciente QA'])->creado_en);
        $this->assertNotNull($this->cita('Sangre', '2027-03-10 09:00:00')->creado_en);
    }

    public function test_the_frontend_does_not_access_the_database(): void
    {
        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator(base_path('../frontend'), RecursiveDirectoryIterator::SKIP_DOTS)
        );

        foreach ($files as $file) {
            if ($file->getExtension() !== 'php') {
                continue;
            }

            $this->assertDoesNotMatchRegularExpression(
                '/MongoDB\\\\|MONGODB_|vendor\/autoload|config\/database/',
                file_get_contents($file->getPathname()),
                $file->getPathname().' accede a la capa de datos; debe usar ApiClient.'
            );
        }
    }

    public function test_frontend_client_reports_an_unreachable_api(): void
    {
        require_once base_path('../frontend/app/services/ApiClient.php');

        try {
            (new \ApiClient(null, 'http://127.0.0.1:1/api'))->get('empresas');
            $this->fail('Se esperaba ApiException.');
        } catch (\ApiException $error) {
            $this->assertSame(502, $error->status);
        }
    }

    private function tokenFor(string $email): string
    {
        $user = User::create(['nombre' => 'Ana', 'email' => $email, 'password' => 'secreta123']);

        return $user->createToken('test')->plainTextToken;
    }

    private function cita(string $examen, string $fecha): Cita
    {
        return Cita::create(['paciente_id' => '507f1f77bcf86cd799439011', 'tipo_examen' => $examen, 'fecha_cita' => $fecha]);
    }
}
