<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CitaController;
use App\Http\Controllers\Api\EmpresaController;
use App\Http\Controllers\Api\PacienteController;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1,register');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('empresas', EmpresaController::class);
    Route::apiResource('pacientes', PacienteController::class);
    // Debe declararse antes del recurso para no confundirse con citas/{cita}.
    Route::get('citas/horas-ocupadas', [CitaController::class, 'horasOcupadas']);
    Route::apiResource('citas', CitaController::class);
});
