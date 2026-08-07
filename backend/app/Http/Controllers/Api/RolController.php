<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRolRequest;
use App\Http\Requests\UpdateRolRequest;
use App\Models\Rol;
use Illuminate\Http\JsonResponse;

class RolController extends Controller
{
    public function index(): JsonResponse
    {
        $roles = Rol::all();

        return response()->json(['data' => $roles], 200);
    }

    public function store(StoreRolRequest $request): JsonResponse
    {
        $rol = Rol::create($request->validated());

        return response()->json(['data' => $rol], 201);
    }

    public function show(int $id): JsonResponse
    {
        $rol = Rol::findOrFail($id);

        return response()->json(['data' => $rol], 200);
    }

    public function update(UpdateRolRequest $request, int $id): JsonResponse
    {
        $rol = Rol::findOrFail($id);
        $rol->update($request->validated());

        return response()->json(['data' => $rol], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $rol = Rol::findOrFail($id);
        $rol->update(['estado_rol' => 'inactivo']);

        return response()->json(['message' => 'Rol desactivado correctamente'], 200);
    }
}
