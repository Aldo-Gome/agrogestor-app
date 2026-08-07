<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRazaRequest;
use App\Http\Requests\UpdateRazaRequest;
use App\Models\Raza;
use Illuminate\Http\JsonResponse;

class RazaController extends Controller
{
    public function index(): JsonResponse
    {
        $razas = Raza::with('especie')->get();

        return response()->json(['data' => $razas], 200);
    }

    public function store(StoreRazaRequest $request): JsonResponse
    {
        $raza = Raza::create($request->validated());

        return response()->json(['data' => $raza], 201);
    }

    public function show(int $id): JsonResponse
    {
        $raza = Raza::with('especie')->findOrFail($id);

        return response()->json(['data' => $raza], 200);
    }

    public function update(UpdateRazaRequest $request, int $id): JsonResponse
    {
        $raza = Raza::findOrFail($id);
        $raza->update($request->validated());

        return response()->json(['data' => $raza], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $raza = Raza::findOrFail($id);
        $raza->update(['estado_raza' => 'inactivo']);

        return response()->json(['message' => 'Raza desactivada correctamente'], 200);
    }
}
