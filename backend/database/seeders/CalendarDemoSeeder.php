<?php

namespace Database\Seeders;

use App\Models\Cita;
use App\Models\Empresa;
use App\Models\Paciente;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class CalendarDemoSeeder extends Seeder
{
    public function run(): void
    {
        $companies = $this->companyProfiles();
        $additionalPatients = $this->additionalPatientProfiles($companies);
        $pacientes = [];

        foreach ($companies as $companyIndex => $companyProfile) {
            $empresa = Empresa::updateOrCreate(
                ['nit' => $companyProfile['nit']],
                [
                    'nombre' => $companyProfile['nombre'],
                    'direccion' => $companyProfile['direccion'],
                    'telefono' => $companyProfile['telefono'],
                ]
            );

            $profiles = $companyIndex === 0
                ? $this->patientProfiles()
                : array_slice($additionalPatients, ($companyIndex - 1) * 5, 5);

            foreach ($profiles as $profile) {
                $pacientes[] = Paciente::updateOrCreate(
                    ['numero_documento' => $profile['numero_documento']],
                    [
                        ...$profile,
                        'empresa_id' => (string) $empresa->id,
                        'tipo_documento' => 'CC',
                    ]
                );
            }
        }

        $legacyCalendarPatients = array_slice($pacientes, 0, 10);
        $monthStarts = [
            CarbonImmutable::now()->startOfMonth(),
            CarbonImmutable::now()->addMonth()->startOfMonth(),
        ];
        $examTypes = ['Sangre', 'Orina', 'Rayos X', 'Ultrasonido', 'Electrocardiograma'];
        $appointmentIndex = 0;

        foreach ($monthStarts as $monthStart) {
            for ($day = 1; $day <= $monthStart->daysInMonth; $day++) {
                $dateTime = $monthStart->setDay($day)
                    ->setTime(8 + (($day - 1) % 9), 0)
                    ->format('Y-m-d H:i:s');
                $paciente = $pacientes[$appointmentIndex % count($pacientes)];
                $tipoExamen = $examTypes[$appointmentIndex % count($examTypes)];
                $legacyPaciente = $legacyCalendarPatients[
                    ($day + $monthStart->month - 1) % count($legacyCalendarPatients)
                ];
                $legacyTipoExamen = $examTypes[($day - 1) % count($examTypes)];

                $cita = Cita::where('demo_key', $dateTime)->first()
                    ?? Cita::where('paciente_id', (string) $legacyPaciente->id)
                        ->where('fecha_cita', $dateTime)
                        ->where('tipo_examen', $legacyTipoExamen)
                        ->whereNull('demo_key')
                        ->first();

                $attributes = [
                    'demo_key' => $dateTime,
                    'paciente_id' => (string) $paciente->id,
                    'fecha_cita' => $dateTime,
                    'tipo_examen' => $tipoExamen,
                ];

                if ($cita) {
                    $cita->forceFill($attributes)->save();
                } else {
                    Cita::create($attributes);
                }

                $appointmentIndex++;
            }
        }
    }

    private function companyProfiles(): array
    {
        return [
            [
                'nit' => '900999999-1',
                'nombre' => 'Servicios Empresariales Andinos S.A.S.',
                'direccion' => 'Calle 72 # 10-34, Bogotá D.C.',
                'telefono' => '6015550100',
                'ciudad' => 'Bogotá D.C.',
            ],
            [
                'nit' => '900812340-1',
                'nombre' => 'Soluciones Logísticas del Caribe S.A.S.',
                'direccion' => 'Carrera 53 # 72-18, Barranquilla',
                'telefono' => '6055550111',
                'ciudad' => 'Barranquilla',
            ],
            [
                'nit' => '901234567-8',
                'nombre' => 'Comercializadora Valle Verde S.A.S.',
                'direccion' => 'Avenida 6N # 24-36, Cali',
                'telefono' => '6025550112',
                'ciudad' => 'Cali',
            ],
            [
                'nit' => '901345678-9',
                'nombre' => 'Servicios Integrales del Eje S.A.S.',
                'direccion' => 'Carrera 8 # 19-42, Pereira',
                'telefono' => '6065550113',
                'ciudad' => 'Pereira',
            ],
            [
                'nit' => '901456789-0',
                'nombre' => 'Tecnología Andina del Norte S.A.S.',
                'direccion' => 'Calle 100 # 19A-30, Bogotá D.C.',
                'telefono' => '6015550114',
                'ciudad' => 'Bogotá D.C.',
            ],
            [
                'nit' => '901567890-1',
                'nombre' => 'Distribuciones Río Claro S.A.S.',
                'direccion' => 'Carrera 27 # 45-16, Bucaramanga',
                'telefono' => '6075550115',
                'ciudad' => 'Bucaramanga',
            ],
            [
                'nit' => '901678901-2',
                'nombre' => 'Agroindustrias La Montaña S.A.S.',
                'direccion' => 'Calle 62 # 23-51, Manizales',
                'telefono' => '6065550116',
                'ciudad' => 'Manizales',
            ],
            [
                'nit' => '901789012-3',
                'nombre' => 'Construcciones Bahía Serena S.A.S.',
                'direccion' => 'Carrera 4 # 8-65, Cartagena',
                'telefono' => '6055550117',
                'ciudad' => 'Cartagena',
            ],
            [
                'nit' => '901890123-4',
                'nombre' => 'Operadora Empresarial del Oriente S.A.S.',
                'direccion' => 'Carrera 43A # 16-72, Medellín',
                'telefono' => '6045550118',
                'ciudad' => 'Medellín',
            ],
            [
                'nit' => '901901234-5',
                'nombre' => 'Grupo Comercial Los Robles S.A.S.',
                'direccion' => 'Carrera 14 # 21-09, Armenia',
                'telefono' => '6065550119',
                'ciudad' => 'Armenia',
            ],
        ];
    }

    private function additionalPatientProfiles(array $companies): array
    {
        $firstNames = [
            'Valentina',
            'Nicolás',
            'Sofía',
            'Samuel',
            'Isabella',
            'Tomás',
            'Luciana',
            'Emilio',
            'Gabriela',
            'Felipe',
            'Antonia',
            'Martín',
            'Daniela',
            'Sebastián',
            'Juliana',
        ];
        $familyNames = ['Rojas', 'Muñoz', 'Restrepo'];
        $secondNames = [
            'Cárdenas',
            'Vélez',
            'Giraldo',
            'Pineda',
            'Ospina',
            'Quintero',
            'Arango',
            'Mejía',
            'Buitrago',
            'Salazar',
            'Castaño',
            'Mora',
            'Rincón',
            'Montoya',
            'Duque',
        ];
        $epsOptions = ['Sura', 'Nueva EPS', 'Sanitas', 'Compensar', 'Famisanar', 'Salud Total'];
        $relationships = ['Hermana', 'Hijo', 'Madre', 'Padre', 'Cónyuge'];
        $profiles = [];

        for ($index = 0; $index < 45; $index++) {
            $companyIndex = 1 + intdiv($index, 5);
            $familyIndex = intdiv($index, 15);
            $birthDate = CarbonImmutable::create(
                1960 + (($index * 13) % 46),
                ($index % 12) + 1,
                ($index % 27) + 1,
            );
            $contactIndex = ($index + 7) % count($firstNames);

            $profiles[] = [
                'numero_documento' => '109902'.str_pad((string) ($index + 1), 4, '0', STR_PAD_LEFT),
                'nombre_completo' => $firstNames[$index % count($firstNames)].' '
                    .$familyNames[$familyIndex].' '.$secondNames[$index % count($secondNames)],
                'direccion' => 'Calle '.(10 + ($index % 70)).' # '.(5 + (($index * 3) % 80))
                    .'-'.(10 + $index).', '.$companies[$companyIndex]['ciudad'],
                'telefono' => substr($companies[$companyIndex]['telefono'], 0, 3)
                    .'555'.str_pad((string) (1200 + $index), 4, '0', STR_PAD_LEFT),
                'celular' => '312555'.str_pad((string) (2000 + $index), 4, '0', STR_PAD_LEFT),
                'fecha_nacimiento' => $birthDate->format('Y-m-d'),
                'edad' => $birthDate->age,
                'eps' => $epsOptions[$index % count($epsOptions)],
                'contacto_emergencia' => $firstNames[$contactIndex].' '.$familyNames[$familyIndex]
                    .' '.$secondNames[$contactIndex],
                'parentesco' => $relationships[$index % count($relationships)],
            ];
        }

        return $profiles;
    }

    private function patientProfiles(): array
    {
        return [
            [
                'numero_documento' => '1099010001',
                'nombre_completo' => 'Mariana Cárdenas Vélez',
                'direccion' => 'Calle 93 # 15-24, Bogotá D.C.',
                'telefono' => '6015550101',
                'celular' => '3105550101',
                'fecha_nacimiento' => '1993-07-14',
                'edad' => 33,
                'eps' => 'Sura',
                'contacto_emergencia' => 'Camila Cárdenas',
                'parentesco' => 'Hermana',
            ],
            [
                'numero_documento' => '1099010002',
                'nombre_completo' => 'Santiago Restrepo Gil',
                'direccion' => 'Carrera 43A # 12-18, Medellín',
                'telefono' => '6045550102',
                'celular' => '3105550102',
                'fecha_nacimiento' => '1988-03-22',
                'edad' => 38,
                'eps' => 'Nueva EPS',
                'contacto_emergencia' => 'Laura Restrepo',
                'parentesco' => 'Esposa',
            ],
            [
                'numero_documento' => '1099010003',
                'nombre_completo' => 'Camila Arango Ríos',
                'direccion' => 'Calle 5 # 38-42, Cali',
                'telefono' => '6025550103',
                'celular' => '3105550103',
                'fecha_nacimiento' => '1996-11-09',
                'edad' => 30,
                'eps' => 'Sanitas',
                'contacto_emergencia' => 'Andrés Arango',
                'parentesco' => 'Padre',
            ],
            [
                'numero_documento' => '1099010004',
                'nombre_completo' => 'Mateo Salazar Giraldo',
                'direccion' => 'Carrera 52 # 76-31, Barranquilla',
                'telefono' => '6055550104',
                'celular' => '3105550104',
                'fecha_nacimiento' => '1979-01-30',
                'edad' => 47,
                'eps' => 'Compensar',
                'contacto_emergencia' => 'Natalia Salazar',
                'parentesco' => 'Hermana',
            ],
            [
                'numero_documento' => '1099010005',
                'nombre_completo' => 'Lucía Fernández Ocampo',
                'direccion' => 'Calle 33 # 22-16, Bucaramanga',
                'telefono' => '6075550105',
                'celular' => '3105550105',
                'fecha_nacimiento' => '1965-09-11',
                'edad' => 61,
                'eps' => 'Famisanar',
                'contacto_emergencia' => 'Julián Fernández',
                'parentesco' => 'Hijo',
            ],
            [
                'numero_documento' => '1099010006',
                'nombre_completo' => 'Andrés Buitrago Mora',
                'direccion' => 'Carrera 7 # 45-20, Bogotá D.C.',
                'telefono' => '6015550106',
                'celular' => '3105550106',
                'fecha_nacimiento' => '1990-05-03',
                'edad' => 36,
                'eps' => 'Sura',
                'contacto_emergencia' => 'Paula Buitrago',
                'parentesco' => 'Hermana',
            ],
            [
                'numero_documento' => '1099010007',
                'nombre_completo' => 'Juliana Castaño Pineda',
                'direccion' => 'Calle 10 # 30-45, Pereira',
                'telefono' => '6065550107',
                'celular' => '3105550107',
                'fecha_nacimiento' => '1983-12-19',
                'edad' => 43,
                'eps' => 'Salud Total',
                'contacto_emergencia' => 'Felipe Castaño',
                'parentesco' => 'Esposo',
            ],
            [
                'numero_documento' => '1099010008',
                'nombre_completo' => 'Daniela Rincón Valdés',
                'direccion' => 'Carrera 4 # 8-27, Manizales',
                'telefono' => '6065550108',
                'celular' => '3105550108',
                'fecha_nacimiento' => '2001-02-25',
                'edad' => 25,
                'eps' => 'Coomeva',
                'contacto_emergencia' => 'Mónica Valdés',
                'parentesco' => 'Madre',
            ],
            [
                'numero_documento' => '1099010009',
                'nombre_completo' => 'Felipe Montoya Vélez',
                'direccion' => 'Calle 30 # 18-56, Cartagena',
                'telefono' => '6055550109',
                'celular' => '3105550109',
                'fecha_nacimiento' => '1986-08-07',
                'edad' => 40,
                'eps' => 'Nueva EPS',
                'contacto_emergencia' => 'Sara Montoya',
                'parentesco' => 'Esposa',
            ],
            [
                'numero_documento' => '1099010010',
                'nombre_completo' => 'Laura Ospina Restrepo',
                'direccion' => 'Carrera 19 # 14-63, Armenia',
                'telefono' => '6065550110',
                'celular' => '3105550110',
                'fecha_nacimiento' => '1972-04-28',
                'edad' => 54,
                'eps' => 'Sanitas',
                'contacto_emergencia' => 'Daniel Ospina',
                'parentesco' => 'Hermano',
            ],
        ];
    }
}
