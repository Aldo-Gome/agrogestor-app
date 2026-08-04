<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAnimalLoteHistorialRequest;
use App\Models\AnimalLoteHistorial;
use Illuminate\Http\JsonResponse;

class AnimalLoteHistorialController extends Controller
{
    public function index(): JsonResponse
    {
        $historial = AnimalLoteHistorial::with(['animal', 'lote', 'empleadoRegistro'])->get();

        return response()->json(['data' => $historial], 200);
    }

    public function store(StoreAnimalLoteHistorialRequest $request): JsonResponse
    {
        $registro = AnimalLoteHistorial::create($request->validated());

        return response()->json(['data' => $registro->load(['animal', 'lote'])], 201);
    }

    public function show(int $id): JsonResponse
    {
        $registro = AnimalLoteHistorial::with(['animal', 'lote', 'empleadoRegistro'])->findOrFail($id);

        return response()->json(['data' => $registro], 200);
    }
}
