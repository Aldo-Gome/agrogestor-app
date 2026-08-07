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

        $movimiento = DB::transaction(function () use ($data) {
            $movimiento = MovimientoInventario::create($data);

            $insumo = Insumo::findOrFail($data['id_insumo']);

            if ($data['tipo_movimiento'] === 'entrada') {
                $insumo->increment('stock_actual', $data['cantidad']);
            } elseif ($data['tipo_movimiento'] === 'salida') {
                $insumo->decrement('stock_actual', $data['cantidad']);
            }

            return $movimiento;
        });

        return response()->json(['data' => $movimiento], 201);
    }

    public function show(int $id): JsonResponse
    {
        $movimiento = MovimientoInventario::with(['insumo', 'usuario'])->findOrFail($id);

        return response()->json(['data' => $movimiento], 200);
    }
}
