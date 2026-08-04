<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUnidadMedidaRequest;
use App\Http\Requests\UpdateUnidadMedidaRequest;
use App\Models\UnidadMedida;
use Illuminate\Http\JsonResponse;

class UnidadMedidaController extends Controller
{
    public function index(): JsonResponse
    {
        $unidades = UnidadMedida::all();

        return response()->json(['data' => $unidades], 200);
    }

    public function store(StoreUnidadMedidaRequest $request): JsonResponse
    {
        $unidad = UnidadMedida::create($request->validated());

        return response()->json(['data' => $unidad], 201);
    }

    public function show(int $id): JsonResponse
    {
        $unidad = UnidadMedida::findOrFail($id);

        return response()->json(['data' => $unidad], 200);
    }

    public function update(UpdateUnidadMedidaRequest $request, int $id): JsonResponse
    {
        $unidad = UnidadMedida::findOrFail($id);
        $unidad->update($request->validated());

        return response()->json(['data' => $unidad], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $unidad = UnidadMedida::findOrFail($id);
        $unidad->update(['estado_unidad_medida' => 'inactivo']);

        return response()->json(['message' => 'Unidad de medida desactivada correctamente'], 200);
    }
}
