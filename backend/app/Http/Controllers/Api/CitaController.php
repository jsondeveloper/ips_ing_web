<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CitaResource;
use App\Models\Cita;
use App\Models\Empresa;
use App\Models\Paciente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;

class CitaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $citas = Cita::orderByDesc('fecha_cita')->get();
        $pacientes = Paciente::query()
            ->get(['nombre_completo', 'empresa_id'])
            ->keyBy(static fn (Paciente $paciente): string => (string) $paciente->getKey());
        $empresas = Empresa::query()
            ->get(['nombre'])
            ->keyBy(static fn (Empresa $empresa): string => (string) $empresa->getKey());

        foreach ($citas as $cita) {
            $paciente = $pacientes->get((string) $cita->paciente_id);
            $empresa = $paciente?->empresa_id
                ? $empresas->get((string) $paciente->empresa_id)
                : null;

            $cita->setAttribute('nombre_completo', $paciente?->nombre_completo);
            $cita->setAttribute('empresa', $empresa?->nombre);
        }

        return CitaResource::collection($citas);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules());
        $this->validatePaciente($data['paciente_id']);
        $data['paciente_id'] = (string) $data['paciente_id'];
        $data['fecha_cita'] = Carbon::parse($data['fecha_cita'])->format('Y-m-d H:i:s');
        $cita = Cita::create($data);
        $this->attachPaciente($cita);

        return (new CitaResource($cita))->response()->setStatusCode(201);
    }

    /** Horas (HH:00) ya reservadas para un tipo de examen en una fecha. */
    public function horasOcupadas(Request $request): JsonResponse
    {
        $data = $request->validate([
            'fecha' => ['required', 'date_format:Y-m-d'],
            'tipo_examen' => ['required', 'string', 'max:100'],
            'excluir' => ['nullable', 'string', 'regex:/^[a-f0-9]{24}$/i'],
        ]);

        $horas = Cita::where('tipo_examen', $data['tipo_examen'])
            ->where('fecha_cita', '>=', $data['fecha'].' 00:00:00')
            ->where('fecha_cita', '<', $data['fecha'].' 24:00:00')
            ->get(['fecha_cita'])
            // Al reprogramar, la cita que se edita no ocupa su propio horario.
            ->reject(static fn (Cita $cita): bool => (string) $cita->getKey() === ($data['excluir'] ?? null))
            ->map(static fn (Cita $cita): string => substr($cita->fecha_cita, 11, 5))
            ->unique()
            ->sort()
            ->values();

        return response()->json(['data' => $horas]);
    }

    public function show(Cita $cita): CitaResource
    {
        return new CitaResource($this->attachPaciente($cita));
    }

    public function update(Request $request, Cita $cita): CitaResource
    {
        $data = $request->validate($this->rules($request));

        if (array_key_exists('paciente_id', $data)) {
            $this->validatePaciente($data['paciente_id']);
            $data['paciente_id'] = (string) $data['paciente_id'];
        }

        if (isset($data['fecha_cita'])) {
            $data['fecha_cita'] = Carbon::parse($data['fecha_cita'])->format('Y-m-d H:i:s');
        }

        $cita->update($data);

        return new CitaResource($this->attachPaciente($cita));
    }

    public function destroy(Cita $cita): Response
    {
        $cita->delete();

        return response()->noContent();
    }

    private function rules(?Request $request = null): array
    {
        $fullUpdate = $request?->isMethod('PUT') ?? false;
        $required = $request ? ($fullUpdate ? ['required'] : ['sometimes', 'required']) : ['required'];

        return [
            'paciente_id' => [...$required, 'string', 'regex:/^[a-f0-9]{24}$/i'],
            'tipo_examen' => [...$required, 'string', 'max:100'],
            'fecha_cita' => [...$required, 'date'],
        ];
    }

    private function validatePaciente(string $pacienteId): void
    {
        if (!Paciente::find($pacienteId)) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'paciente_id' => ['El paciente seleccionado no existe.'],
            ]);
        }
    }

    private function attachPaciente(Cita $cita): Cita
    {
        $paciente = Paciente::find((string) $cita->paciente_id);
        $empresa = $paciente?->empresa_id
            ? Empresa::find((string) $paciente->empresa_id)
            : null;

        $cita->setAttribute('nombre_completo', $paciente?->nombre_completo);
        $cita->setAttribute('empresa', $empresa?->nombre);

        return $cita;
    }
}
