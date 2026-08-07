<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInsumoRequest;
use App\Http\Requests\UpdateInsumoRequest;
use App\Models\Insumo;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class InsumoController extends Controller
{
    public function index(): JsonResponse
    {
        $insumos = Insumo::with(['categoriaInsumo', 'unidadMedida'])->get();

        return response()->json(['data' => $insumos], 200);
    }

    public function store(StoreInsumoRequest $request): JsonResponse
    {
        $data = $request->validated();

        DB::statement('CALL sp_insertar_insumo(?, ?, ?, ?, ?, ?, ?)', [
            $data['nombre_insumo'],
            $data['id_categoria_insumo'],
            $data['id_unidad_medida'],
            $data['stock_actual'] ?? 0,
            $data['stock_minimo'] ?? 0,
            $data['costo_unitario_promedio'] ?? 0,
            $data['estado_insumo'] ?? 'activo',
        ]);

        $insumo = Insumo::latest('id_insumo')->first();

        return response()->json(['data' => $insumo], 201);
    }

    public function show(int $id): JsonResponse
    {
        $insumo = Insumo::with(['categoriaInsumo', 'unidadMedida'])->findOrFail($id);

        return response()->json(['data' => $insumo], 200);
    }

    public function update(UpdateInsumoRequest $request, int $id): JsonResponse
    {
        $data = $request->validated();
        $insumoExistente = Insumo::findOrFail($id);

        DB::statement('CALL sp_actualizar_insumo(?, ?, ?, ?, ?, ?, ?, ?)', [
            $id,
            $data['nombre_insumo'] ?? $insumoExistente->nombre_insumo,
            $data['id_categoria_insumo'] ?? $insumoExistente->id_categoria_insumo,
            $data['id_unidad_medida'] ?? $insumoExistente->id_unidad_medida,
            $data['stock_actual'] ?? $insumoExistente->stock_actual,
            $data['stock_minimo'] ?? $insumoExistente->stock_minimo,
            $data['costo_unitario_promedio'] ?? $insumoExistente->costo_unitario_promedio,
            $data['estado_insumo'] ?? $insumoExistente->estado_insumo,
        ]);

        $insumo = Insumo::with(['categoriaInsumo', 'unidadMedida'])->findOrFail($id);

        return response()->json(['data' => $insumo], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        DB::statement('CALL sp_baja_insumo(?)', [$id]);

        return response()->json(['message' => 'Insumo desactivado correctamente'], 200);
    }
}
