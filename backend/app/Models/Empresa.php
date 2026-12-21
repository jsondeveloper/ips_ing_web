<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Empresa extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'empresas';

    protected $fillable = ['nombre', 'nit', 'direccion', 'telefono'];

    public $timestamps = false;
}
