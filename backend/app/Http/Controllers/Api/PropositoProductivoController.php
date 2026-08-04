<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePropositoProductivoRequest;
use App\Http\Requests\UpdatePropositoProductivoRequest;
use App\Models\PropositoProductivo;
use Illuminate\Http\JsonResponse;

class PropositoProductivoController extends Controller
{
    public function index(): JsonResponse
    {
        $propositos = PropositoProductivo::all();

        return response()->json(['data' => $propositos], 200);
    }

    public function store(StorePropositoProductivoRequest $request): JsonResponse
    {
        $proposito = PropositoProductivo::create($request->validated());

        return response()->json(['data' => $proposito], 201);
    }

    public function show(int $id): JsonResponse
    {
        $proposito = PropositoProductivo::findOrFail($id);

        return response()->json(['data' => $proposito], 200);
    }

    public function update(UpdatePropositoProductivoRequest $request, int $id): JsonResponse
    {
        $proposito = PropositoProductivo::findOrFail($id);
        $proposito->update($request->validated());

        return response()->json(['data' => $proposito], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $proposito = PropositoProductivo::findOrFail($id);
        $proposito->update(['estado_proposito' => 'inactivo']);

        return response()->json(['message' => 'Propósito desactivado correctamente'], 200);
    }
}
