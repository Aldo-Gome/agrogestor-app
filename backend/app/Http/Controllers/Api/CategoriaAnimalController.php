<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoriaAnimalRequest;
use App\Http\Requests\UpdateCategoriaAnimalRequest;
use App\Models\CategoriaAnimal;
use Illuminate\Http\JsonResponse;

class CategoriaAnimalController extends Controller
{
    public function index(): JsonResponse
    {
        $categorias = CategoriaAnimal::with('especie')->get();

        return response()->json(['data' => $categorias], 200);
    }

    public function store(StoreCategoriaAnimalRequest $request): JsonResponse
    {
        $categoria = CategoriaAnimal::create($request->validated());

        return response()->json(['data' => $categoria], 201);
    }

    public function show(int $id): JsonResponse
    {
        $categoria = CategoriaAnimal::with('especie')->findOrFail($id);

        return response()->json(['data' => $categoria], 200);
    }

    public function update(UpdateCategoriaAnimalRequest $request, int $id): JsonResponse
    {
        $categoria = CategoriaAnimal::findOrFail($id);
        $categoria->update($request->validated());

        return response()->json(['data' => $categoria], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $categoria = CategoriaAnimal::findOrFail($id);
        $categoria->update(['estado_categoria' => 'inactivo']);

        return response()->json(['message' => 'Categoría desactivada correctamente'], 200);
    }
}
