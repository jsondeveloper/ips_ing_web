<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Cita extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'citas';

    protected $fillable = ['paciente_id', 'tipo_examen', 'fecha_cita', 'demo_key'];

    public $timestamps = false;
}
