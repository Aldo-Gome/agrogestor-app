<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContratoEmpleadoRequest;
use App\Http\Requests\UpdateContratoEmpleadoRequest;
use App\Models\ContratoEmpleado;
use Illuminate\Http\JsonResponse;

class ContratoEmpleadoController extends Controller
{
    public function index(): JsonResponse
    {
        $contratos = ContratoEmpleado::with('empleado')->get();

        return response()->json(['data' => $contratos], 200);
    }

    public function store(StoreContratoEmpleadoRequest $request): JsonResponse
    {
        $contrato = ContratoEmpleado::create($request->validated());

        return response()->json(['data' => $contrato], 201);
    }

    public function show(int $id): JsonResponse
    {
        $contrato = ContratoEmpleado::with('empleado')->findOrFail($id);

        return response()->json(['data' => $contrato], 200);
    }

    public function update(UpdateContratoEmpleadoRequest $request, int $id): JsonResponse
    {
        $contrato = ContratoEmpleado::findOrFail($id);
        $contrato->update($request->validated());

        return response()->json(['data' => $contrato], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $contrato = ContratoEmpleado::findOrFail($id);
        $contrato->update(['estado_contrato' => 'anulado']);

        return response()->json(['message' => 'Contrato anulado correctamente'], 200);
    }
}
