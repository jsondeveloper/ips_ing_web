<?php

namespace App\Models\Concerns;

/** Sella la fecha de creación en el campo creado_en (formato ya usado en la base). */
trait RegistraCreacion
{
    public static function bootRegistraCreacion(): void
    {
        static::creating(function ($model): void {
            $model->creado_en ??= now()->format('Y-m-d H:i:s');
        });
    }
}
