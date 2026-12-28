<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Validation\ValidationException;
use MongoDB\Driver\Exception\BulkWriteException;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->redirectGuestsTo(
            fn (Request $request) => $request->is('api/*') ? null : '/login',
        );

        // Detrás de un proxy que termina TLS (Cloud Run), TRUSTED_PROXIES="*" hace que el límite de
        // intentos de login use la IP real de cada cliente y no la del proxy. Sin la variable no se
        // confía en cabeceras reenviadas. Debe ser una variable de entorno: .env aún no se ha leído.
        if ($proxies = env('TRUSTED_PROXIES')) {
            $middleware->trustProxies(
                at: $proxies,
                headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PROTO,
            );
        }
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->render(function (Throwable $exception, Request $request) {
            if (!$request->is('api/*')) {
                return null;
            }

            if ($exception instanceof ValidationException) {
                return response()->json([
                    'error' => [
                        'code' => 'VALIDATION_ERROR',
                        'message' => 'Los datos enviados no son válidos.',
                        'details' => $exception->errors(),
                    ],
                ], 400);
            }

            if ($exception instanceof BulkWriteException && $exception->getCode() === 11000) {
                return response()->json([
                    'error' => [
                        'code' => 'DATA_CONFLICT',
                        'message' => 'El registro entra en conflicto con datos existentes o relaciones.',
                    ],
                ], 409);
            }

            if ($exception instanceof AuthenticationException) {
                return response()->json([
                    'error' => ['code' => 'UNAUTHENTICATED', 'message' => 'Debe iniciar sesión para acceder a la API.'],
                ], 401);
            }

            if ($exception instanceof AuthorizationException) {
                return response()->json([
                    'error' => ['code' => 'FORBIDDEN', 'message' => 'No tiene permiso para esta operación.'],
                ], 403);
            }

            if ($exception instanceof ModelNotFoundException) {
                return response()->json([
                    'error' => ['code' => 'NOT_FOUND', 'message' => 'El recurso solicitado no existe.'],
                ], 404);
            }

            if ($exception instanceof HttpExceptionInterface) {
                $status = $exception->getStatusCode();
                $code = match ($status) {
                    401 => 'UNAUTHENTICATED',
                    403 => 'FORBIDDEN',
                    404 => 'NOT_FOUND',
                    405 => 'METHOD_NOT_ALLOWED',
                    default => $status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR',
                };
                $message = $status >= 500
                    ? 'Ocurrió un error interno en el servidor.'
                    : ($exception->getMessage() ?: 'La solicitud no se pudo completar.');

                return response()->json([
                    'error' => ['code' => $code, 'message' => $message],
                ], $status);
            }

            return response()->json([
                'error' => [
                    'code' => 'INTERNAL_ERROR',
                    'message' => 'Ocurrió un error interno en el servidor.',
                ],
            ], 500);
        });
    })->create();
