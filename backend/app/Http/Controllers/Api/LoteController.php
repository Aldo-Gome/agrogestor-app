<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLoteRequest;
use App\Http\Requests\UpdateLoteRequest;
use App\Models\Lote;
use Illuminate\Http\JsonResponse;

use Illuminate\Http\Request;

class LoteController extends Controller
{
    public function index(): JsonResponse
    {
        $lotes = Lote::all();

        return response()->json(['data' => $lotes], 200);
    }

    public function store(StoreLoteRequest $request): JsonResponse
    {
        $lote = Lote::create($request->validated());

        return response()->json(['data' => $lote], 201);
    }

    public function show(int $id): JsonResponse
    {
        $lote = Lote::with('animalesActuales')->findOrFail($id);

        return response()->json(['data' => $lote], 200);
    }

    public function update(UpdateLoteRequest $request, int $id): JsonResponse
    {
        $lote = Lote::findOrFail($id);
        $lote->update($request->validated());

        return response()->json(['data' => $lote], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $lote = Lote::findOrFail($id);
        $lote->update(['estado_lote' => 'inactivo']);

        return response()->json(['message' => 'Lote desactivado correctamente'], 200);
    }

    public function asignarAnimal(Request $request, int $id_lote): JsonResponse
    {
        $request->validate([
            'id_animal'            => 'required|integer|exists:animal,id_animal',
            'id_empleado_registro' => 'required|integer|exists:empleado,id_empleado',
        ]);

        $id_animal = $request->input('id_animal');
        $id_empleado_registro = $request->input('id_empleado_registro');

        $registro = \App\Models\AnimalLoteHistorial::create([
            'id_animal'            => $id_animal,
            'id_lote'              => $id_lote,
            'fecha_ingreso'        => now()->toDateString(),
            'id_empleado_registro' => $id_empleado_registro,
        ]);

        return response()->json([
            'message' => 'Animal asignado al lote correctamente',
            'data' => $registro
        ], 200);
    }

    public function removerAnimal(Request $request, int $id_lote): JsonResponse
    {
        $request->validate([
            'id_animal' => 'required|integer|exists:animal,id_animal',
        ]);

        $id_animal = $request->input('id_animal');
        $animal = \App\Models\Animal::findOrFail($id_animal);

        if ($animal->id_lote_actual != $id_lote) {
            return response()->json(['message' => 'El animal no pertenece a este lote'], 400);
        }

        $animal->id_lote_actual = null;
        $animal->save();

        \App\Models\AnimalLoteHistorial::where('id_animal', $id_animal)
            ->whereNull('fecha_salida')
            ->update([
                'fecha_salida'  => now()->toDateString(),
                'motivo_salida' => 'Removido del lote'
            ]);

        return response()->json([
            'message' => 'Animal removido del lote correctamente'
        ], 200);
    }
}
