<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EmpresaResource;
use App\Models\Empresa;
use App\Models\Paciente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class EmpresaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $empresas = Empresa::orderBy('nombre')->get();
        $cantidadesPorEmpresa = [];

        foreach (Paciente::query()->get(['empresa_id']) as $paciente) {
            $empresaId = (string) ($paciente->empresa_id ?? '');
            if ($empresaId !== '') {
                $cantidadesPorEmpresa[$empresaId] = ($cantidadesPorEmpresa[$empresaId] ?? 0) + 1;
            }
        }

        foreach ($empresas as $empresa) {
            $empresa->setAttribute(
                'cantidad_empleados',
                $cantidadesPorEmpresa[(string) $empresa->id] ?? 0
            );
        }

        return EmpresaResource::collection($empresas);
    }

    public function store(Request $request): JsonResponse
    {
        $empresa = Empresa::create($request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'nit' => ['nullable', 'string', 'max:20'],
            'direccion' => ['nullable', 'string', 'max:255'],
            'telefono' => ['nullable', 'string', 'max:20'],
        ]));

        $empresa->setAttribute(
            'cantidad_empleados',
            Paciente::where('empresa_id', (string) $empresa->id)->count()
        );

        return (new EmpresaResource($empresa))->response()->setStatusCode(201);
    }

    public function show(Empresa $empresa): EmpresaResource
    {
        $empresa->setAttribute(
            'cantidad_empleados',
            Paciente::where('empresa_id', (string) $empresa->id)->count()
        );

        return new EmpresaResource($empresa);
    }

    public function update(Request $request, Empresa $empresa): EmpresaResource
    {
        $fullUpdate = $request->isMethod('PUT');
        $required = $fullUpdate ? ['required'] : ['sometimes', 'required'];
        $optional = $fullUpdate ? ['present', 'nullable'] : ['sometimes', 'nullable'];

        $empresa->update($request->validate([
            'nombre' => [...$required, 'string', 'max:150'],
            'nit' => [...$optional, 'string', 'max:20'],
            'direccion' => [...$optional, 'string', 'max:255'],
            'telefono' => [...$optional, 'string', 'max:20'],
        ]));
        $empresa->setAttribute(
            'cantidad_empleados',
            Paciente::where('empresa_id', (string) $empresa->id)->count()
        );

        return new EmpresaResource($empresa);
    }

    public function destroy(Empresa $empresa): Response
    {
        Paciente::where('empresa_id', (string) $empresa->id)->update(['empresa_id' => null]);
        $empresa->delete();

        return response()->noContent();
    }
}
