<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCargoRequest;
use App\Http\Requests\UpdateCargoRequest;
use App\Models\Cargo;
use Illuminate\Http\JsonResponse;

class CargoController extends Controller
{
    public function index(): JsonResponse
    {
        $cargos = Cargo::all();

        return response()->json(['data' => $cargos], 200);
    }

    public function store(StoreCargoRequest $request): JsonResponse
    {
        $cargo = Cargo::create($request->validated());

        return response()->json(['data' => $cargo], 201);
    }

    public function show(int $id): JsonResponse
    {
        $cargo = Cargo::findOrFail($id);

        return response()->json(['data' => $cargo], 200);
    }

    public function update(UpdateCargoRequest $request, int $id): JsonResponse
    {
        $cargo = Cargo::findOrFail($id);
        $cargo->update($request->validated());

        return response()->json(['data' => $cargo], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $cargo = Cargo::findOrFail($id);
        $cargo->update(['estado_cargo' => 'inactivo']);

        return response()->json(['message' => 'Cargo desactivado correctamente'], 200);
    }
}
