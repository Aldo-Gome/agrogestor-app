<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLoteRequest;
use App\Http\Requests\UpdateLoteRequest;
use App\Models\Lote;
use Illuminate\Http\JsonResponse;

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
}
