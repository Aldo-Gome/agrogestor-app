<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClienteRequest;
use App\Http\Requests\UpdateClienteRequest;
use App\Models\Cliente;
use Illuminate\Http\JsonResponse;

class ClienteController extends Controller
{
    public function index(): JsonResponse
    {
        $clientes = Cliente::all();

        return response()->json(['data' => $clientes], 200);
    }

    public function store(StoreClienteRequest $request): JsonResponse
    {
        $cliente = Cliente::create($request->validated());

        return response()->json(['data' => $cliente], 201);
    }

    public function show(int $id): JsonResponse
    {
        $cliente = Cliente::findOrFail($id);

        return response()->json(['data' => $cliente], 200);
    }

    public function update(UpdateClienteRequest $request, int $id): JsonResponse
    {
        $cliente = Cliente::findOrFail($id);
        $cliente->update($request->validated());

        return response()->json(['data' => $cliente], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $cliente = Cliente::findOrFail($id);
        try {
            $cliente->delete();
            return response()->json(['message' => 'Cliente eliminado permanentemente'], 200);
        } catch (\Illuminate\Database\QueryException $e) {
            $cliente->update(['estado_cliente' => 'inactivo']);
            return response()->json(['message' => 'Cliente desactivado (no se puede eliminar porque tiene ventas)'], 200);
        }
    }
}
