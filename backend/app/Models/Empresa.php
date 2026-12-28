<?php

namespace App\Models;

use App\Models\Concerns\RegistraCreacion;
use MongoDB\Laravel\Eloquent\Model;

class Empresa extends Model
{
    use RegistraCreacion;

    protected $connection = 'mongodb';

    protected $collection = 'empresas';

    protected $fillable = ['nombre', 'nit', 'direccion', 'telefono'];

    public $timestamps = false;
}
