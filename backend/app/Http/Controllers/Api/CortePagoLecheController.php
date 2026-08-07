<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCortePagoLecheRequest;
use App\Models\CortePagoLeche;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\QueryException;

class CortePagoLecheController extends Controller
{
    public function index(): JsonResponse
    {
        $cortes = CortePagoLeche::with('usuarioGenero')->get();

        return response()->json(['data' => $cortes], 200);
    }

    private function calcularRangoCorteLeche(Carbon $hoy): array
    {
        // Viernes anterior a hoy (hoy es sábado, así que "ayer" siempre es viernes)
        $fechaFin = $hoy->copy()->subDay();

        // Sábado de esa misma semana de cobro (6 días antes del viernes de fin)
        $fechaInicio = $fechaFin->copy()->subDays(6);

        return [
            'fecha_inicio' => $fechaInicio->toDateString(),
            'fecha_fin'    => $fechaFin->toDateString(),
        ];
    }

    private function validarDiaDeCorte(Carbon $hoy): void
    {
        if ($hoy->dayOfWeek !== Carbon::SATURDAY) {
            throw ValidationException::withMessages([
                'fecha' => ['Los cortes de pago de leche solo pueden generarse los días sábado.'],
            ]);
        }
    }

    public function store(StoreCortePagoLecheRequest $request): JsonResponse
    {
        $hoy = Carbon::now();
        $this->validarDiaDeCorte($hoy);
        
        $rango = $this->calcularRangoCorteLeche($hoy);
        $data = $request->validated();

        try {
            DB::statement('CALL sp_generar_corte_leche(?, ?, ?, ?)', [
                $rango['fecha_inicio'],
                $rango['fecha_fin'],
                $data['precio_por_litro'],
                $data['id_usuario'],
            ]);
        } catch (QueryException $e) {
            if ($e->getCode() == 23000) {
                return response()->json(['message' => 'Ya existe un corte generado para esta semana (sábado a viernes).'], 422);
            }
            throw $e;
        }

        $corte = CortePagoLeche::with(['usuarioGenero', 'entregasLeche'])
        ->where('fecha_inicio', $rango['fecha_inicio'])
        ->where('fecha_fin', $rango['fecha_fin'])
        ->latest('id')
        ->firstOrFail();

        return response()->json(['data' => $corte], 201);
    }

    public function show(int $id): JsonResponse
    {
        $corte = CortePagoLeche::with(['usuarioGenero', 'entregasLeche'])->findOrFail($id);

        return response()->json(['data' => $corte], 200);
    }
}
