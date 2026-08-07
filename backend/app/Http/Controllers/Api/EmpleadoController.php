<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmpleadoRequest;
use App\Http\Requests\UpdateEmpleadoRequest;
use App\Models\Empleado;
use Illuminate\Http\JsonResponse;

class EmpleadoController extends Controller
{
    public function index(): JsonResponse
    {
        $empleados = Empleado::with(['cargo', 'contratos'])->get();

        return response()->json(['data' => $empleados], 200);
    }

    public function store(StoreEmpleadoRequest $request): JsonResponse
    {
        $empleado = Empleado::create($request->validated());

        return response()->json(['data' => $empleado], 201);
    }

    public function show(int $id): JsonResponse
    {
        $empleado = Empleado::with(['cargo', 'contratos'])->findOrFail($id);

        return response()->json(['data' => $empleado], 200);
    }

    public function update(UpdateEmpleadoRequest $request, int $id): JsonResponse
    {
        $empleado = Empleado::findOrFail($id);
        $empleado->update($request->validated());

        return response()->json(['data' => $empleado], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $empleado = Empleado::findOrFail($id);
        $empleado->update(['estado_empleado' => 'inactivo']);

        return response()->json(['message' => 'Empleado desactivado correctamente'], 200);
    }
}
