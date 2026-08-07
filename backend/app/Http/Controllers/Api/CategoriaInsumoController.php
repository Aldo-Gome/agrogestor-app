<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoriaInsumoRequest;
use App\Http\Requests\UpdateCategoriaInsumoRequest;
use App\Models\CategoriaInsumo;
use Illuminate\Http\JsonResponse;

class CategoriaInsumoController extends Controller
{
    public function index(): JsonResponse
    {
        $categorias = CategoriaInsumo::all();

        return response()->json(['data' => $categorias], 200);
    }

    public function store(StoreCategoriaInsumoRequest $request): JsonResponse
    {
        $categoria = CategoriaInsumo::create($request->validated());

        return response()->json(['data' => $categoria], 201);
    }

    public function show(int $id): JsonResponse
    {
        $categoria = CategoriaInsumo::findOrFail($id);

        return response()->json(['data' => $categoria], 200);
    }

    public function update(UpdateCategoriaInsumoRequest $request, int $id): JsonResponse
    {
        $categoria = CategoriaInsumo::findOrFail($id);
        $categoria->update($request->validated());

        return response()->json(['data' => $categoria], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $categoria = CategoriaInsumo::findOrFail($id);
        $categoria->update(['estado_categoria_insumo' => 'inactivo']);

        return response()->json(['message' => 'Categoría de insumo desactivada correctamente'], 200);
    }
}
