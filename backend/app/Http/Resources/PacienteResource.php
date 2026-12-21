<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PacienteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'empresa_id' => $this->empresa_id,
            'empresa' => $this->empresa,
            'nombre_completo' => $this->nombre_completo,
            'tipo_documento' => $this->tipo_documento,
            'numero_documento' => $this->numero_documento,
            'direccion' => $this->direccion,
            'telefono' => $this->telefono,
            'celular' => $this->celular,
            'fecha_nacimiento' => $this->fecha_nacimiento,
            'edad' => $this->edad,
            'eps' => $this->eps,
            'contacto_emergencia' => $this->contacto_emergencia,
            'parentesco' => $this->parentesco,
            'creado_en' => $this->creado_en,
        ];
    }
}
