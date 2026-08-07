<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMovimientoInventarioRequest;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class MovimientoInventarioController extends Controller
{
    public function index(): JsonResponse
    {
        $movimientos = MovimientoInventario::with(['insumo', 'usuario'])->get();

        return response()->json(['data' => $movimientos], 200);
    }

    public function store(StoreMovimientoInventarioRequest $request): JsonResponse
    {
        $data = $request->validated();

        $insumo = Insumo::findOrFail($data['id_insumo']);
        if ($insumo->estado_insumo !== 'activo') {
            return response()->json([
                'message' => 'No se puede registrar movimiento para un insumo inactivo.'
            ], 422);
        }

        DB::statement('CALL sp_registrar_movimiento_inventario(?, ?, ?, ?, ?, ?, ?, ?, ?)', [
            $data['id_insumo'],
            $data['tipo_movimiento'],
            $data['cantidad'],
            $data['costo_unitario'],
            $data['fecha_movimiento'] ?? null,
            $data['origen_modulo'],
            $data['referencia_id'] ?? null,
            $data['id_usuario'],
            $data['observacion'] ?? null,
        ]);

        $movimiento = MovimientoInventario::latest('id')->first();

        return response()->json(['data' => $movimiento], 201);
    }

    public function show(int $id): JsonResponse
    {
        $movimiento = MovimientoInventario::with(['insumo', 'usuario'])->findOrFail($id);

        return response()->json(['data' => $movimiento], 200);
    }
}
