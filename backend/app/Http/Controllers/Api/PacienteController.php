<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PacienteResource;
use App\Models\Empresa;
use App\Models\Paciente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class PacienteController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $pacientes = Paciente::orderBy('nombre_completo')->get();
        $empresas = Empresa::query()
            ->get(['nombre'])
            ->keyBy(static fn (Empresa $empresa): string => (string) $empresa->getKey());

        foreach ($pacientes as $paciente) {
            $empresa = $paciente->empresa_id
                ? $empresas->get((string) $paciente->empresa_id)
                : null;
            $paciente->setAttribute('empresa', $empresa?->nombre);
        }

        return PacienteResource::collection($pacientes);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules());
        $this->validateEmpresa($data['empresa_id'] ?? null);
        $data['empresa_id'] = isset($data['empresa_id']) ? (string) $data['empresa_id'] : null;
        $paciente = Paciente::create($data);
        $this->attachEmpresa($paciente);

        return (new PacienteResource($paciente))->response()->setStatusCode(201);
    }

    public function show(Paciente $paciente): PacienteResource
    {
        return new PacienteResource($this->attachEmpresa($paciente));
    }

    public function update(Request $request, Paciente $paciente): PacienteResource
    {
        $data = $request->validate($this->rules($request, $paciente));
        if (array_key_exists('empresa_id', $data)) {
            $this->validateEmpresa($data['empresa_id']);
            $data['empresa_id'] = $data['empresa_id'] === null ? null : (string) $data['empresa_id'];
        }
        $paciente->update($data);

        return new PacienteResource($this->attachEmpresa($paciente));
    }

    public function destroy(Paciente $paciente): Response
    {
        \App\Models\Cita::where('paciente_id', (string) $paciente->id)->delete();
        $paciente->delete();

        return response()->noContent();
    }

    private function rules(?Request $request = null, ?Paciente $paciente = null): array
    {
        $fullUpdate = $request?->isMethod('PUT') ?? false;
        $required = $request ? ($fullUpdate ? ['required'] : ['sometimes', 'required']) : ['required'];
        $optional = $request ? ($fullUpdate ? ['present', 'nullable'] : ['sometimes', 'nullable']) : ['nullable'];
        $uniqueDocument = Rule::unique('pacientes', 'numero_documento');
        if ($paciente) {
            $uniqueDocument->ignore($paciente->id);
        }

        return [
            'nombre_completo' => [...$required, 'string', 'max:150'],
            'tipo_documento' => [...$optional, 'string', 'max:20'],
            'numero_documento' => [
                ...$optional,
                'string',
                'max:20',
                $uniqueDocument,
            ],
            'empresa_id' => [...$optional, 'string', 'regex:/^[a-f0-9]{24}$/i'],
            'direccion' => [...$optional, 'string', 'max:150'],
            'telefono' => [...$optional, 'string', 'max:20'],
            'celular' => [...$optional, 'string', 'max:20'],
            'fecha_nacimiento' => [...$optional, 'date_format:Y-m-d', 'before_or_equal:today'],
            'edad' => [...$optional, 'integer', 'between:0,130'],
            'eps' => [...$optional, 'string', 'max:100'],
            'contacto_emergencia' => [...$optional, 'string', 'max:150'],
            'parentesco' => [...$optional, 'string', 'max:50'],
        ];
    }

    private function validateEmpresa(?string $empresaId): void
    {
        if ($empresaId !== null && !Empresa::find($empresaId)) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'empresa_id' => ['La empresa seleccionada no existe.'],
            ]);
        }
    }

    private function attachEmpresa(Paciente $paciente): Paciente
    {
        $empresa = $paciente->empresa_id
            ? Empresa::find((string) $paciente->empresa_id)
            : null;
        $paciente->setAttribute('empresa', $empresa?->nombre);

        return $paciente;
    }
}
