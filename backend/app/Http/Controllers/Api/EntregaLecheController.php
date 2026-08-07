<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEntregaLecheRequest;
use App\Models\DetalleEntregaLeche;
use App\Models\EntregaLeche;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class EntregaLecheController extends Controller
{
    public function index(): JsonResponse
    {
        $entregas = EntregaLeche::with(['lote', 'empleadoResponsable'])->get();

        return response()->json(['data' => $entregas], 200);
    }

    public function store(StoreEntregaLecheRequest $request): JsonResponse
    {
        $data = $request->validated();

        $entrega = DB::transaction(function () use ($data) {
            $entrega = EntregaLeche::create([
                'fecha'                   => $data['fecha'],
                'id_lote'                 => $data['id_lote'],
                'turno'                   => $data['turno'],
                'id_empleado_responsable' => $data['id_empleado_responsable'],
            ]);

            foreach ($data['detalles'] as $detalle) {
                DetalleEntregaLeche::create([
                    'id_entrega_leche'  => $entrega->id,
                    'id_animal'         => $detalle['id_animal'],
                    'litros_producidos' => $detalle['litros_producidos'],
                ]);
            }

            return $entrega;
        });

        return response()->json(['data' => $entrega->load('detalles')], 201);
    }

    public function show(int $id): JsonResponse
    {
        $entrega = EntregaLeche::with(['lote', 'empleadoResponsable', 'detalles.animal'])->findOrFail($id);

        return response()->json(['data' => $entrega], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $entrega = EntregaLeche::findOrFail($id);
        $entrega->update(['estado' => 'anulado']);

        return response()->json(['message' => 'Entrega de leche anulada correctamente'], 200);
    }
}
