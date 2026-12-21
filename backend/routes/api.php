<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CitaController;
use App\Http\Controllers\Api\EmpresaController;
use App\Http\Controllers\Api\PacienteController;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('empresas', EmpresaController::class);
    Route::apiResource('pacientes', PacienteController::class);
    Route::apiResource('citas', CitaController::class);
});
