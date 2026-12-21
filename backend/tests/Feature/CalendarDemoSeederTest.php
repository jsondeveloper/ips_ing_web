<?php

namespace Tests\Feature;

use App\Models\Cita;
use App\Models\Empresa;
use App\Models\Paciente;
use Carbon\CarbonImmutable;
use Database\Seeders\CalendarDemoSeeder;
use Tests\TestCase;

class CalendarDemoSeederTest extends TestCase
{
    public function test_calendar_seeder_creates_months_of_appointments_idempotently(): void
    {
        $this->artisan('db:seed', [
            '--class' => CalendarDemoSeeder::class,
            '--force' => true,
            '--no-interaction' => true,
        ])->assertExitCode(0);

        $expectedDays = CarbonImmutable::now()->startOfMonth()->daysInMonth
            + CarbonImmutable::now()->startOfMonth()->addMonth()->daysInMonth;

        $companies = Empresa::all();
        $this->assertCount(10, $companies);
        $this->assertSame(55, Paciente::count());

        foreach ($companies as $companyRecord) {
            $expectedPatients = $companyRecord->nit === '900999999-1' ? 10 : 5;
            $this->assertSame(
                $expectedPatients,
                Paciente::where('empresa_id', (string) $companyRecord->id)->count()
            );
        }

        $empresa = Empresa::where('nit', '900999999-1')->firstOrFail();
        $this->assertSame(10, Paciente::where('empresa_id', (string) $empresa->id)->count());
        $this->assertSame($expectedDays, Cita::count());
        $dates = Cita::query()->pluck('fecha_cita')->unique()->values()->all();
        $this->assertCount($expectedDays, $dates);
        $types = Cita::query()->pluck('tipo_examen')->unique()->sort()->values()->all();
        $this->assertSame([
            'Electrocardiograma',
            'Orina',
            'Rayos X',
            'Sangre',
            'Ultrasonido',
        ], $types);
        $appointments = Cita::all();
        $patientIds = $appointments->pluck('paciente_id')->unique();
        $this->assertCount(55, $patientIds);

        $patientsById = Paciente::all(['empresa_id'])
            ->keyBy(static fn (Paciente $patient): string => (string) $patient->id);
        $companyIds = $patientIds
            ->map(static fn ($patientId) => $patientsById->get((string) $patientId)?->empresa_id)
            ->filter()
            ->unique();
        $this->assertCount(10, $companyIds);

        $typeCounts = Cita::query()->pluck('tipo_examen')->countBy();
        $this->assertSame(12, min($typeCounts->all()));
        $this->assertSame(13, max($typeCounts->all()));
        $this->assertSame(
            'Mariana Cárdenas Vélez',
            Paciente::where('numero_documento', '1099010001')->firstOrFail()->nombre_completo
        );

        $firstMonthStart = CarbonImmutable::now()->startOfMonth();
        $legacyPatientIndex = $firstMonthStart->month % 10;
        $legacyPatientDocument = '109901'.str_pad((string) ($legacyPatientIndex + 1), 4, '0', STR_PAD_LEFT);
        $legacyDateTime = $firstMonthStart->setDay(1)->setTime(8, 0)->format('Y-m-d H:i:s');
        $legacyCita = Cita::where('fecha_cita', $legacyDateTime)->firstOrFail();
        $legacyCita->forceFill([
            'demo_key' => null,
            'paciente_id' => (string) Paciente::where('numero_documento', $legacyPatientDocument)->firstOrFail()->id,
            'tipo_examen' => 'Sangre',
        ])->save();

        $this->artisan('db:seed', [
            '--class' => CalendarDemoSeeder::class,
            '--force' => true,
            '--no-interaction' => true,
        ])->assertExitCode(0);

        $this->assertSame(10, Empresa::count());
        $this->assertSame(55, Paciente::count());
        $this->assertSame($expectedDays, Cita::count());
        $this->assertSame(10, Paciente::where('empresa_id', (string) $empresa->id)->count());
        $migratedCita = Cita::where('demo_key', $legacyDateTime)->firstOrFail();
        $this->assertSame(
            (string) Paciente::where('numero_documento', '1099010001')->firstOrFail()->id,
            (string) $migratedCita->paciente_id
        );
    }
}
