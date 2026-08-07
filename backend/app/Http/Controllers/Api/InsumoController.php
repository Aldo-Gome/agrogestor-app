<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInsumoRequest;
use App\Http\Requests\UpdateInsumoRequest;
use App\Models\Insumo;
use Illuminate\Http\JsonResponse;

class InsumoController extends Controller
{
    public function index(): JsonResponse
    {
        $insumos = Insumo::with(['categoriaInsumo', 'unidadMedida'])->get();

        return response()->json(['data' => $insumos], 200);
    }

    public function store(StoreInsumoRequest $request): JsonResponse
    {
        $insumo = Insumo::create($request->validated());

        return response()->json(['data' => $insumo], 201);
    }

    public function show(int $id): JsonResponse
    {
        $insumo = Insumo::with(['categoriaInsumo', 'unidadMedida'])->findOrFail($id);

        return response()->json(['data' => $insumo], 200);
    }

    public function update(UpdateInsumoRequest $request, int $id): JsonResponse
    {
        $insumo = Insumo::findOrFail($id);
        $insumo->update($request->validated());

        return response()->json(['data' => $insumo], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $insumo = Insumo::findOrFail($id);
        $insumo->update(['estado_insumo' => 'inactivo']);

        return response()->json(['message' => 'Insumo desactivado correctamente'], 200);
    }
}
