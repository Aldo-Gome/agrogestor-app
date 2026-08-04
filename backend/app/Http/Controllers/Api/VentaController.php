<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVentaRequest;
use App\Models\DetalleVenta;
use App\Models\Venta;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class VentaController extends Controller
{
    public function index(): JsonResponse
    {
        $ventas = Venta::with(['cliente', 'tipoVenta', 'empleadoResponsable'])->get();

        return response()->json(['data' => $ventas], 200);
    }

    public function store(StoreVentaRequest $request): JsonResponse
    {
        $data = $request->validated();

        $venta = DB::transaction(function () use ($data) {
            $venta = Venta::create([
                'fecha_venta'             => $data['fecha_venta'],
                'id_cliente'              => $data['id_cliente'],
                'id_tipo_venta'           => $data['id_tipo_venta'],
                'id_empleado_responsable' => $data['id_empleado_responsable'],
                'precio_por_libra'        => $data['precio_por_libra'] ?? null,
                'precio_global'           => $data['precio_global'] ?? null,
            ]);

            foreach ($data['detalles'] as $detalle) {
                $precioAplicado = $data['precio_global']
                    ?? ($data['precio_por_libra'] * $detalle['peso_animal']);

                DetalleVenta::create([
                    'id_venta'        => $venta->id,
                    'id_animal'       => $detalle['id_animal'],
                    'peso_animal'     => $detalle['peso_animal'],
                    'precio_aplicado' => $precioAplicado,
                    'subtotal'        => $data['precio_por_libra']
                        ? $data['precio_por_libra'] * $detalle['peso_animal']
                        : $precioAplicado,
                ]);
            }

            return $venta;
        });

        return response()->json(['data' => $venta->load('detalles')], 201);
    }

    public function show(int $id): JsonResponse
    {
        $venta = Venta::with(['cliente', 'tipoVenta', 'empleadoResponsable', 'detalles.animal'])->findOrFail($id);

        return response()->json(['data' => $venta], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $venta = Venta::findOrFail($id);
        $venta->update(['estado_venta' => 'anulado']);

        return response()->json(['message' => 'Venta anulada correctamente'], 200);
    }
}
