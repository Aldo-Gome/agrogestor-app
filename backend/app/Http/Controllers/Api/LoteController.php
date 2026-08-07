<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLoteRequest;
use App\Http\Requests\UpdateLoteRequest;
use App\Models\Lote;
use Illuminate\Http\JsonResponse;

use Illuminate\Http\Request;

class LoteController extends Controller
{
    public function index(): JsonResponse
    {
        $lotes = Lote::all();

        return response()->json(['data' => $lotes], 200);
    }

    public function store(StoreLoteRequest $request): JsonResponse
    {
        $lote = Lote::create($request->validated());

        return response()->json(['data' => $lote], 201);
    }

    public function show(int $id): JsonResponse
    {
        $lote = Lote::with('animalesActuales')->findOrFail($id);

        return response()->json(['data' => $lote], 200);
    }

    public function update(UpdateLoteRequest $request, int $id): JsonResponse
    {
        $lote = Lote::findOrFail($id);
        $lote->update($request->validated());

        return response()->json(['data' => $lote], 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $lote = Lote::findOrFail($id);

        // Desvincular animales que apunten a este lote
        $lote->animalesActuales()->update(['id_lote_actual' => null]);

        // Eliminar registros de tablas dependientes para evitar errores de clave foránea
        $lote->historialAnimales()->delete();
        $lote->bitacorasAlimentacion()->delete();
        $lote->entregasLeche()->delete();

        // Borrado físico directo en la base de datos
        $lote->delete();

        return response()->json(['message' => 'Lote eliminado correctamente'], 200);
    }

    public function asignarAnimal(Request $request, int $id_lote): JsonResponse
    {
        $request->validate([
            'id_animal'            => 'required|integer|exists:animal,id_animal',
            'id_empleado_registro' => 'required|integer|exists:empleado,id_empleado',
        ]);

        $id_animal = $request->input('id_animal');
        $id_empleado_registro = $request->input('id_empleado_registro');
        $fecha_ingreso = now()->toDateString();

        // Check if database driver is mysql to drop/recreate trigger temporarily
        $isMysql = \Illuminate\Support\Facades\DB::getDriverName() === 'mysql';

        \Illuminate\Support\Facades\DB::beginTransaction();
        try {
            // Disable foreign key checks
            \Illuminate\Support\Facades\DB::statement('SET foreign_key_checks=0;');

            // 1. Update previous active lot histories manually
            \Illuminate\Support\Facades\DB::table('animal_lote_historial')
                ->where('id_animal', $id_animal)
                ->whereNull('fecha_salida')
                ->update([
                    'fecha_salida'  => $fecha_ingreso,
                    'motivo_salida' => 'Transferencia de lote'
                ]);

            // 2. Temporarily drop triggers if MySQL is used to prevent Error 1442
            if ($isMysql) {
                \Illuminate\Support\Facades\DB::unprepared('DROP TRIGGER IF EXISTS trg_animal_lote_before_insert;');
                \Illuminate\Support\Facades\DB::unprepared('DROP TRIGGER IF EXISTS trg_animal_lote_after_insert;');
            }

            // 3. Insert new history record
            $id_historial = \Illuminate\Support\Facades\DB::table('animal_lote_historial')->insertGetId([
                'id_animal'            => $id_animal,
                'id_lote'              => $id_lote,
                'fecha_ingreso'        => $fecha_ingreso,
                'id_empleado_registro' => $id_empleado_registro,
                'created_at'           => now(),
                'updated_at'           => now(),
            ]);

            // 4. Update animal table with the new lot
            \Illuminate\Support\Facades\DB::table('animal')
                ->where('id_animal', $id_animal)
                ->update(['id_lote_actual' => $id_lote]);

            // 5. Recreate MySQL triggers to preserve database integrity
            if ($isMysql) {
                \Illuminate\Support\Facades\DB::unprepared("
                    CREATE TRIGGER trg_animal_lote_before_insert
                    BEFORE INSERT ON animal_lote_historial
                    FOR EACH ROW
                    BEGIN
                        UPDATE animal_lote_historial
                           SET fecha_salida = NEW.fecha_ingreso,
                               motivo_salida = COALESCE(motivo_salida, 'Transferencia de lote')
                         WHERE id_animal = NEW.id_animal
                           AND fecha_salida IS NULL;
                    END
                ");
                \Illuminate\Support\Facades\DB::unprepared("
                    CREATE TRIGGER trg_animal_lote_after_insert
                    AFTER INSERT ON animal_lote_historial
                    FOR EACH ROW
                    BEGIN
                        UPDATE animal SET id_lote_actual = NEW.id_lote WHERE id_animal = NEW.id_animal;
                    END
                ");
            }

            // Restore foreign key checks
            \Illuminate\Support\Facades\DB::statement('SET foreign_key_checks=1;');
            \Illuminate\Support\Facades\DB::commit();

            return response()->json([
                'message' => 'Animal asignado al lote correctamente',
                'data' => [
                    'id' => $id_historial,
                    'id_animal' => $id_animal,
                    'id_lote' => $id_lote,
                    'fecha_ingreso' => $fecha_ingreso
                ]
            ], 200);

        } catch (\Exception $e) {
            // Restore foreign key checks in case of failure
            try {
                \Illuminate\Support\Facades\DB::statement('SET foreign_key_checks=1;');
            } catch (\Exception $ex) {}
            
            \Illuminate\Support\Facades\DB::rollBack();
            return response()->json([
                'message' => 'Error al asignar animal: ' . $e->getMessage()
            ], 500);
        }
    }

    public function removerAnimal(Request $request, int $id_lote): JsonResponse
    {
        $request->validate([
            'id_animal' => 'required|integer|exists:animal,id_animal',
        ]);

        $id_animal = $request->input('id_animal');
        $animal = \App\Models\Animal::findOrFail($id_animal);

        if ($animal->id_lote_actual != $id_lote) {
            return response()->json(['message' => 'El animal no pertenece a este lote'], 400);
        }

        $animal->id_lote_actual = null;
        $animal->save();

        \App\Models\AnimalLoteHistorial::where('id_animal', $id_animal)
            ->whereNull('fecha_salida')
            ->update([
                'fecha_salida'  => now()->toDateString(),
                'motivo_salida' => 'Removido del lote'
            ]);

        return response()->json([
            'message' => 'Animal removido del lote correctamente'
        ], 200);
    }
}
