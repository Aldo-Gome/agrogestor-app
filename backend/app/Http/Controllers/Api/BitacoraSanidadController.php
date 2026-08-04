<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBitacoraSanidadRequest;
use App\Models\BitacoraSanidad;
use App\Models\DetalleSanidad;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class BitacoraSanidadController extends Controller
{
    public function index(): JsonResponse
    {
        $bitacoras = BitacoraSanidad::with(['tipoEvento', 'empleadoResponsable'])->get();

        return response()->json(['data' => $bitacoras], 200);
    }

    public function store(StoreBitacoraSanidadRequest $request): JsonResponse
    {
        $data = $request->validated();

        $bitacora = DB::transaction(function () use ($data) {
            $bitacora = BitacoraSanidad::create([
                'fecha'                    => $data['fecha'],
                'id_tipo_evento_sanitario' => $data['id_tipo_evento_sanitario'],
                'id_empleado_responsable'  => $data['id_empleado_responsable'],
                'observacion_general'      => $data['observacion_general'] ?? null,
            ]);

            foreach ($data['detalles'] as $detalle) {
                DetalleSanidad::create([
                    'id_bitacora_sanidad' => $bitacora->id,
                    'id_animal'           => $detalle['id_animal'],
                    'id_insumo'           => $detalle['id_insumo'] ?? null,
                    'dosis_aplicada'      => $detalle['dosis_aplicada'] ?? null,
                    'proxima_aplicacion'  => $detalle['proxima_aplicacion'] ?? null,
                    'observacion'         => $detalle['observacion'] ?? null,
                ]);
            }

            return $bitacora;
        });

        return response()->json(['data' => $bitacora->load('detalles')], 201);
    }

    public function show(int $id): JsonResponse
    {
        $bitacora = BitacoraSanidad::with(['tipoEvento', 'empleadoResponsable', 'detalles.animal', 'detalles.insumo'])->findOrFail($id);

        return response()->json(['data' => $bitacora], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $bitacora = BitacoraSanidad::findOrFail($id);
        $bitacora->update(['estado' => 'anulado']);

        return response()->json(['message' => 'Bitácora de sanidad anulada correctamente'], 200);
    }
}
