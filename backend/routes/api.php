<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\AnimalController;
use App\Http\Controllers\Api\AnimalLoteHistorialController;
use App\Http\Controllers\Api\BitacoraAlimentacionController;
use App\Http\Controllers\Api\BitacoraSanidadController;
use App\Http\Controllers\Api\CargoController;
use App\Http\Controllers\Api\CategoriaAnimalController;
use App\Http\Controllers\Api\CategoriaInsumoController;
use App\Http\Controllers\Api\ClienteController;
use App\Http\Controllers\Api\ContratoEmpleadoController;
use App\Http\Controllers\Api\CortePagoLecheController;
use App\Http\Controllers\Api\EmpleadoController;
use App\Http\Controllers\Api\EntregaLecheController;
use App\Http\Controllers\Api\EspecieController;
use App\Http\Controllers\Api\InsumoController;
use App\Http\Controllers\Api\LoteController;
use App\Http\Controllers\Api\MovimientoInventarioController;
use App\Http\Controllers\Api\PropositoProductivoController;
use App\Http\Controllers\Api\RazaController;
use App\Http\Controllers\Api\RolController;
use App\Http\Controllers\Api\TipoEventoSanitarioController;
use App\Http\Controllers\Api\TipoVentaController;
use App\Http\Controllers\Api\UnidadMedidaController;
use App\Http\Controllers\Api\VentaController;
use Illuminate\Support\Facades\Route;

// ─── Autenticación ─────────────────────────────────────────────────────────
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});

// ─── Módulo 1: Autenticación, Roles y Personal ─────────────────────────────
Route::apiResource('roles', RolController::class);
Route::apiResource('cargos', CargoController::class);
Route::apiResource('empleados', EmpleadoController::class);
Route::apiResource('contratos-empleados', ContratoEmpleadoController::class);

// ─── Módulo 2: Catálogos del Hato y Registro Central ───────────────────────
Route::apiResource('especies', EspecieController::class);
Route::apiResource('razas', RazaController::class);
Route::apiResource('categorias-animales', CategoriaAnimalController::class);
Route::apiResource('propositos', PropositoProductivoController::class);
Route::apiResource('animales', AnimalController::class);

// ─── Módulo 3: Lotes y Trazabilidad ────────────────────────────────────────
Route::apiResource('lotes', LoteController::class);
Route::post('lotes/{lote}/asignar', [LoteController::class, 'asignarAnimal']);
Route::post('lotes/{lote}/remover', [LoteController::class, 'removerAnimal']);
Route::apiResource('animal-lote-historial', AnimalLoteHistorialController::class)->only(['index', 'store', 'show']);

// ─── Módulo 4: Inventario e Insumos ────────────────────────────────────────
Route::apiResource('categorias-insumos', CategoriaInsumoController::class);
Route::apiResource('unidades-medida', UnidadMedidaController::class);
Route::apiResource('insumos', InsumoController::class);
Route::apiResource('movimientos-inventario', MovimientoInventarioController::class)->only(['index', 'store', 'show']);

// ─── Módulo 5: Alimentación ────────────────────────────────────────────────
Route::apiResource('bitacoras-alimentacion', BitacoraAlimentacionController::class)->only(['index', 'store', 'show', 'destroy']);

// ─── Módulo 6: Sanidad ─────────────────────────────────────────────────────
Route::apiResource('tipos-evento-sanitario', TipoEventoSanitarioController::class);
Route::apiResource('bitacoras-sanidad', BitacoraSanidadController::class)->only(['index', 'store', 'show', 'destroy']);

// ─── Módulo 7: Producción Lechera ──────────────────────────────────────────
Route::apiResource('entregas-leche', EntregaLecheController::class)->only(['index', 'store', 'show', 'update', 'destroy']);
Route::apiResource('cortes-pago-leche', CortePagoLecheController::class)->only(['index', 'store', 'show']);

// ─── Módulo 8: Comercialización y Ventas ───────────────────────────────────
Route::apiResource('clientes', ClienteController::class);
Route::apiResource('tipos-venta', TipoVentaController::class);
Route::apiResource('ventas', VentaController::class)->only(['index', 'store', 'show', 'update', 'destroy']);

// Route to check API status and prevent 404 on base URL
Route::get('/', function () {
    return response()->json([
        'message' => 'AgroGestor API v1.0',
        'status' => 'online',
        'database' => 'connected'
    ]);
});

