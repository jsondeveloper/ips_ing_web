<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:100', 'unique:usuarios,email'],
            'password' => ['required', 'string', 'min:6', 'max:72'],
        ], [
            'email.unique' => 'El correo ya está registrado.',
        ]);

        // La contraseña se cifra con bcrypt por el cast "hashed" del modelo.
        $user = new User($data);
        $user->created_at = now()->format('Y-m-d H:i:s');
        $user->save();

        return response()->json(['data' => $this->userData($user)], 201);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->userData($request->user())]);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:100'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'error' => [
                    'code' => 'UNAUTHENTICATED',
                    'message' => 'Las credenciales no son válidas.',
                ],
            ], 401);
        }

        return response()->json([
            'token' => $user->createToken('ips-web', ['*'], now()->addDays(7))->plainTextToken,
            'data' => $this->userData($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(null, 204);
    }

    private function userData(User $user): array
    {
        return [
            'id' => (string) $user->id,
            'nombre' => $user->nombre,
            'email' => $user->email,
        ];
    }
}
