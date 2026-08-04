<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAnimalRequest;
use App\Http\Requests\UpdateAnimalRequest;
use App\Models\Animal;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AnimalController extends Controller
{
    public function index(): JsonResponse
    {
        $animales = Animal::with(['especie', 'raza', 'proposito', 'categoria'])->get();

        return response()->json(['data' => $animales], 200);
    }

    public function store(StoreAnimalRequest $request): JsonResponse
    {
        $data = $request->validated();

        DB::statement('CALL sp_insertar_animal(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
            $data['arete'] ?? null,
            $data['alias'] ?? null,
            $data['id_especie'],
            $data['id_raza'],
            $data['id_proposito'],
            $data['id_categoria'],
            $data['sexo'],
            $data['fecha_nacimiento'],
            $data['peso_inicial'],
            $data['id_madre'] ?? null,
            $data['id_padre'] ?? null,
        ]);

        $animal = Animal::latest('id_animal')->first();

        return response()->json(['data' => $animal], 201);
    }

    public function show(int $id): JsonResponse
    {
        $animal = Animal::with(['especie', 'raza', 'proposito', 'categoria', 'madre', 'padre'])->findOrFail($id);

        return response()->json(['data' => $animal], 200);
    }

    public function update(UpdateAnimalRequest $request, int $id): JsonResponse
    {
        $data = $request->validated();

        DB::statement('CALL sp_actualizar_animal(?, ?, ?, ?, ?)', [
            $id,
            $data['arete'] ?? null,
            $data['alias'] ?? null,
            $data['id_categoria'] ?? Animal::findOrFail($id)->id_categoria,
            $data['peso_inicial'] ?? Animal::findOrFail($id)->peso_inicial,
        ]);

        $animal = Animal::with(['especie', 'raza', 'proposito', 'categoria'])->findOrFail($id);

        return response()->json(['data' => $animal], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        DB::statement('CALL sp_baja_animal(?, ?)', [
            $id,
            'baja',
        ]);

        return response()->json(['message' => 'Animal dado de baja correctamente'], 200);
    }
}
