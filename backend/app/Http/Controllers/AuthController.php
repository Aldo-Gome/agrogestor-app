<?php

namespace App\Http\Controllers;

use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $usuario = Usuario::where('username', $request->username)
            ->where('estado_usuario', 'activo')
            ->first();

        if (!$usuario || !Hash::check($request->password, $usuario->password_hash)) {
            return response()->json([
                'message' => 'Credenciales incorrectas',
            ], 401);
        }

        $usuario->update(['ultimo_acceso' => now()]);

        $token = $usuario->createToken('auth_token')->plainTextToken;

        $usuario->load(['empleado', 'rol']);

        return response()->json([
            'token' => $token,
            'usuario' => [
                'id_usuario' => $usuario->id_usuario,
                'username' => $usuario->username,
                'nombres' => $usuario->empleado->nombres ?? null,
                'apellidos' => $usuario->empleado->apellidos ?? null,
                'rol' => $usuario->rol->nombre_rol ?? null,
                'id_rol' => $usuario->id_rol,
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Sesión cerrada']);
    }

    public function me(Request $request)
    {
        $usuario = $request->user();
        $usuario->load(['empleado', 'rol']);

        return response()->json([
            'usuario' => [
                'id_usuario' => $usuario->id_usuario,
                'username' => $usuario->username,
                'nombres' => $usuario->empleado->nombres ?? null,
                'apellidos' => $usuario->empleado->apellidos ?? null,
                'rol' => $usuario->rol->nombre_rol ?? null,
                'id_rol' => $usuario->id_rol,
            ],
        ]);
    }
}
