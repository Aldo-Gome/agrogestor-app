<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBitacoraAlimentacionRequest;
use App\Models\BitacoraAlimentacion;
use App\Models\DetalleAlimentacion;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class BitacoraAlimentacionController extends Controller
{
    public function index(): JsonResponse
    {
        $bitacoras = BitacoraAlimentacion::with(['lote', 'empleadoResponsable'])->get();

        return response()->json(['data' => $bitacoras], 200);
    }

    public function store(StoreBitacoraAlimentacionRequest $request): JsonResponse
    {
        $data = $request->validated();

        $bitacora = DB::transaction(function () use ($data) {
            $bitacora = BitacoraAlimentacion::create([
                'fecha'                   => $data['fecha'],
                'id_lote'                 => $data['id_lote'] ?? null,
                'id_empleado_responsable' => $data['id_empleado_responsable'],
                'observacion'             => $data['observacion'] ?? null,
            ]);

            foreach ($data['detalles'] as $detalle) {
                DetalleAlimentacion::create([
                    'id_bitacora_alimentacion' => $bitacora->id,
                    'id_animal'                => $detalle['id_animal'],
                    'id_insumo'                => $detalle['id_insumo'],
                    'cantidad_suministrada'    => $detalle['cantidad_suministrada'],
                ]);
            }

            return $bitacora;
        });

        return response()->json(['data' => $bitacora->load('detalles')], 201);
    }

    public function show(int $id): JsonResponse
    {
        $bitacora = BitacoraAlimentacion::with(['lote', 'empleadoResponsable', 'detalles.animal', 'detalles.insumo'])->findOrFail($id);

        return response()->json(['data' => $bitacora], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $bitacora = BitacoraAlimentacion::findOrFail($id);
        $bitacora->update(['estado' => 'anulado']);

        return response()->json(['message' => 'Bitácora de alimentación anulada correctamente'], 200);
    }
}
