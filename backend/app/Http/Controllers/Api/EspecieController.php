<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEspecieRequest;
use App\Http\Requests\UpdateEspecieRequest;
use App\Models\Especie;
use Illuminate\Http\JsonResponse;

class EspecieController extends Controller
{
    public function index(): JsonResponse
    {
        $especies = Especie::all();

        return response()->json(['data' => $especies], 200);
    }

    public function store(StoreEspecieRequest $request): JsonResponse
    {
        $especie = Especie::create($request->validated());

        return response()->json(['data' => $especie], 201);
    }

    public function show(int $id): JsonResponse
    {
        $especie = Especie::findOrFail($id);

        return response()->json(['data' => $especie], 200);
    }

    public function update(UpdateEspecieRequest $request, int $id): JsonResponse
    {
        $especie = Especie::findOrFail($id);
        $especie->update($request->validated());

        return response()->json(['data' => $especie], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $especie = Especie::findOrFail($id);
        $especie->update(['estado_especie' => 'inactivo']);

        return response()->json(['message' => 'Especie desactivada correctamente'], 200);
    }
}
