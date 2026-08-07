<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTipoVentaRequest;
use App\Http\Requests\UpdateTipoVentaRequest;
use App\Models\TipoVenta;
use Illuminate\Http\JsonResponse;

class TipoVentaController extends Controller
{
    public function index(): JsonResponse
    {
        $tipos = TipoVenta::all();

        return response()->json(['data' => $tipos], 200);
    }

    public function store(StoreTipoVentaRequest $request): JsonResponse
    {
        $tipo = TipoVenta::create($request->validated());

        return response()->json(['data' => $tipo], 201);
    }

    public function show(int $id): JsonResponse
    {
        $tipo = TipoVenta::findOrFail($id);

        return response()->json(['data' => $tipo], 200);
    }

    public function update(UpdateTipoVentaRequest $request, int $id): JsonResponse
    {
        $tipo = TipoVenta::findOrFail($id);
        $tipo->update($request->validated());

        return response()->json(['data' => $tipo], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $tipo = TipoVenta::findOrFail($id);
        try {
            $tipo->delete();
            return response()->json(['message' => 'Tipo de venta eliminado permanentemente'], 200);
        } catch (\Illuminate\Database\QueryException $e) {
            $tipo->update(['estado_tipo_venta' => 'inactivo']);
            return response()->json(['message' => 'Tipo de venta desactivado (no se puede eliminar porque tiene ventas)'], 200);
        }
    }
}
