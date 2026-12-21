<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CitaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'paciente_id' => $this->paciente_id,
            'nombre_completo' => $this->nombre_completo,
            'empresa' => $this->empresa,
            'tipo_examen' => $this->tipo_examen,
            'fecha_cita' => $this->fecha_cita,
            'creado_en' => $this->creado_en,
        ];
    }
}
