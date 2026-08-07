<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVentaRequest;
use App\Http\Requests\UpdateVentaRequest;
use App\Models\DetalleVenta;
use App\Models\Venta;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class VentaController extends Controller
{
    public function index(): JsonResponse
    {
        $ventas = Venta::with(['cliente', 'tipoVenta', 'empleadoResponsable'])
            ->orderByDesc('id')
            ->get();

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

            $pesoTotalVenta = collect($data['detalles'])->sum('peso_animal');

            foreach ($data['detalles'] as $detalle) {
                if (isset($data['precio_global']) && $data['precio_global'] > 0) {
                    $proporcion     = $detalle['peso_animal'] / $pesoTotalVenta;
                    $subtotal       = round($data['precio_global'] * $proporcion, 2);
                    $precioAplicado = round($subtotal / $detalle['peso_animal'], 2);
                } else {
                    $precioAplicado = $data['precio_por_libra'];
                    $subtotal       = round($precioAplicado * $detalle['peso_animal'], 2);
                }

                DetalleVenta::create([
                    'id_venta'        => $venta->id,
                    'id_animal'       => $detalle['id_animal'],
                    'peso_animal'     => $detalle['peso_animal'],
                    'precio_aplicado' => $precioAplicado,
                    'subtotal'        => $subtotal,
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

    public function update(UpdateVentaRequest $request, int $id): JsonResponse
    {
        $venta = Venta::with('detalles')->findOrFail($id);

        if ($venta->estado_venta === 'anulado') {
            return response()->json(['message' => 'No se puede editar una venta anulada'], 422);
        }

        $data = $request->validated();

        DB::transaction(function () use ($venta, $data) {
            // 1. Actualizar campos de cabecera
            $venta->update([
                'fecha_venta'             => $data['fecha_venta'],
                'id_cliente'              => $data['id_cliente'],
                'id_tipo_venta'           => $data['id_tipo_venta'],
                'id_empleado_responsable' => $data['id_empleado_responsable'],
                'precio_por_libra'        => $data['precio_por_libra'] ?? null,
                'precio_global'           => $data['precio_global'] ?? null,
            ]);

            // 2. Recalcular subtotales de detalles con el nuevo precio
            $pesoTotal  = $venta->detalles->sum('peso_animal');
            $nuevoTotal = 0;

            foreach ($venta->detalles as $det) {
                if (isset($data['precio_global']) && $data['precio_global'] > 0) {
                    $proporcion     = $pesoTotal > 0 ? ($det->peso_animal / $pesoTotal) : 0;
                    $subtotal       = round($data['precio_global'] * $proporcion, 2);
                    $precioAplicado = $det->peso_animal > 0 ? round($subtotal / $det->peso_animal, 2) : 0;
                } else {
                    $precioAplicado = $data['precio_por_libra'];
                    $subtotal       = round($precioAplicado * $det->peso_animal, 2);
                }

                $det->update([
                    'precio_aplicado' => $precioAplicado,
                    'subtotal'        => $subtotal,
                ]);

                $nuevoTotal += $subtotal;
            }

            // 3. Actualizar total_venta directamente (el trigger solo dispara en INSERT)
            $venta->update(['total_venta' => round($nuevoTotal, 2)]);
        });

        $venta->load(['cliente', 'tipoVenta', 'empleadoResponsable', 'detalles.animal']);

        return response()->json(['data' => $venta], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $venta = Venta::findOrFail($id);
        $venta->update(['estado_venta' => 'anulado']);

        return response()->json(['message' => 'Venta anulada correctamente'], 200);
    }
}
