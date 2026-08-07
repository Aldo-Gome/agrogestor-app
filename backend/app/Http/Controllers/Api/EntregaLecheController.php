<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEntregaLecheRequest;
use App\Http\Requests\UpdateEntregaLecheRequest;
use App\Models\DetalleEntregaLeche;
use App\Models\EntregaLeche;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EntregaLecheController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $entregas = EntregaLeche::with(['lote', 'empleadoResponsable'])
            ->when($request->filled('id_lote'), fn ($q) => $q->where('id_lote', $request->id_lote))
            ->when($request->filled('id_empleado_responsable'), fn ($q) => $q->where('id_empleado_responsable', $request->id_empleado_responsable))
            ->when($request->filled('estado'), fn ($q) => $q->where('estado', $request->estado))
            ->when($request->filled('fecha_inicio'), fn ($q) => $q->whereDate('fecha', '>=', $request->fecha_inicio))
            ->when($request->filled('fecha_fin'), fn ($q) => $q->whereDate('fecha', '<=', $request->fecha_fin))
            ->orderBy('fecha', 'desc')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return response()->json($entregas, 200);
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

    // Método para actualizar una entrega de leche
    public function update(UpdateEntregaLecheRequest $request, int $id): JsonResponse
    {
        $entrega = EntregaLeche::findOrFail($id);

        if ($entrega->estado === 'anulado') {
            return response()->json([
                'message' => 'No es posible editar una entrega anulada.',
            ], 422);
        }

        if ($entrega->id_corte_pago_leche !== null) {
            return response()->json([
                'message' => 'No es posible editar una entrega que ya pertenece a un corte de pago generado.',
            ], 422);
        }

        $validado = $request->validated();

        $entrega = DB::transaction(function () use ($entrega, $validado) {
            $entrega->update([
                'fecha'                   => $validado['fecha'],
                'id_lote'                 => $validado['id_lote'],
                'id_empleado_responsable' => $validado['id_empleado_responsable'],
            ]);

            $entrega->detalles()->delete();

            foreach ($validado['detalles'] as $detalle) {
                $entrega->detalles()->create([
                    'id_animal'         => $detalle['id_animal'],
                    'litros_producidos' => $detalle['litros_producidos'],
                ]);
            }

            return $entrega->fresh(['lote', 'empleadoResponsable', 'detalles.animal']);
        });

        return response()->json(['data' => $entrega], 200);
    }

    // Parche para anular una entrega de leche
    public function destroy(int $id): JsonResponse
    {
        $entrega = EntregaLeche::findOrFail($id);

        if ($entrega->id_corte_pago_leche !== null) {
            return response()->json([
                'message' => 'No es posible anular una entrega que ya pertenece a un corte de pago generado.',
            ], 422);
        }

        $entrega->update(['estado' => 'anulado']);
        return response()->json(['message' => 'Entrega de leche anulada correctamente'], 200);
    }
}
