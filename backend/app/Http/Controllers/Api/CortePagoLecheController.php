<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCortePagoLecheRequest;
use App\Models\CortePagoLeche;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class CortePagoLecheController extends Controller
{
    public function index(): JsonResponse
    {
        $cortes = CortePagoLeche::with('usuarioGenero')->get();

        return response()->json(['data' => $cortes], 200);
    }

    public function store(StoreCortePagoLecheRequest $request): JsonResponse
    {
        $data = $request->validated();

        DB::statement('CALL sp_generar_corte_leche(?, ?, ?, ?)', [
            $data['fecha_inicio'],
            $data['fecha_fin'],
            $data['precio_por_litro'],
            $data['id_usuario'],
        ]);

        $corte = CortePagoLeche::with(['usuarioGenero', 'entregasLeche'])
        ->where('fecha_inicio', $data['fecha_inicio'])
        ->where('fecha_fin', $data['fecha_fin'])
        ->latest('id')
        ->firstOrFail();

        return response()->json(['data' => $corte], 201);
    }

    public function show(int $id): JsonResponse
    {
        $corte = CortePagoLeche::with(['usuarioGenero', 'entregasLeche'])->findOrFail($id);

        return response()->json(['data' => $corte], 200);
    }
}
