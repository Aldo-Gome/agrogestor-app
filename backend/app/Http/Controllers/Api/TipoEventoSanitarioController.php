<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTipoEventoSanitarioRequest;
use App\Http\Requests\UpdateTipoEventoSanitarioRequest;
use App\Models\TipoEventoSanitario;
use Illuminate\Http\JsonResponse;

class TipoEventoSanitarioController extends Controller
{
    public function index(): JsonResponse
    {
        $tipos = TipoEventoSanitario::all();

        return response()->json(['data' => $tipos], 200);
    }

    public function store(StoreTipoEventoSanitarioRequest $request): JsonResponse
    {
        $tipo = TipoEventoSanitario::create($request->validated());

        return response()->json(['data' => $tipo], 201);
    }

    public function show(int $id): JsonResponse
    {
        $tipo = TipoEventoSanitario::findOrFail($id);

        return response()->json(['data' => $tipo], 200);
    }

    public function update(UpdateTipoEventoSanitarioRequest $request, int $id): JsonResponse
    {
        $tipo = TipoEventoSanitario::findOrFail($id);
        $tipo->update($request->validated());

        return response()->json(['data' => $tipo], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $tipo = TipoEventoSanitario::findOrFail($id);
        $tipo->update(['estado_tipo_evento' => 'inactivo']);

        return response()->json(['message' => 'Tipo de evento sanitario desactivado correctamente'], 200);
    }
}
