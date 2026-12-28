<?php

namespace App\Models;

use App\Models\Concerns\RegistraCreacion;
use MongoDB\Laravel\Eloquent\Model;

class Paciente extends Model
{
    use RegistraCreacion;

    protected $connection = 'mongodb';

    protected $collection = 'pacientes';

    protected $fillable = [
        'empresa_id',
        'nombre_completo',
        'tipo_documento',
        'numero_documento',
        'direccion',
        'telefono',
        'celular',
        'fecha_nacimiento',
        'edad',
        'eps',
        'contacto_emergencia',
        'parentesco',
    ];

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'edad' => 'integer',
        ];
    }
}
