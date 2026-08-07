<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Rol;
use App\Models\Cargo;
use App\Models\Empleado;
use App\Models\Usuario;
use App\Models\ContratoEmpleado;
use App\Models\Especie;
use App\Models\Raza;
use App\Models\CategoriaAnimal;
use App\Models\PropositoProductivo;
use App\Models\Lote;
use App\Models\Animal;
use App\Models\CategoriaInsumo;
use App\Models\UnidadMedida;
use App\Models\Insumo;
use App\Models\MovimientoInventario;
use App\Models\Cliente;
use App\Models\TipoVenta;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;

class AgroGestorSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles, Cargos y Empleados
        $rolAdmin = Rol::firstOrCreate(['nombre_rol' => 'Administrador']);
        $rolStaff = Rol::firstOrCreate(['nombre_rol' => 'Trabajador']);

        $cargoAdmin = Cargo::firstOrCreate(['nombre_cargo' => 'Gerente de Finca'], ['salario_base' => 25000]);
        $cargoCorral = Cargo::firstOrCreate(['nombre_cargo' => 'Corralero'], ['salario_base' => 12000]);
        $cargoVete = Cargo::firstOrCreate(['nombre_cargo' => 'Veterinario'], ['salario_base' => 18000]);

        $empAdmin = Empleado::firstOrCreate(['dni' => '0801198012345'], [
            'nombres' => 'Juan Alberto', 'apellidos' => 'Pérez', 'telefono' => '99887766', 'fecha_ingreso' => Carbon::now()->subYears(3), 'id_cargo' => $cargoAdmin->id_cargo
        ]);
        Usuario::firstOrCreate(['username' => 'admin@agrogestor.com'], [
            'id_empleado' => $empAdmin->id_empleado, 'id_rol' => $rolAdmin->id_rol, 'password_hash' => Hash::make('password')
        ]);
        ContratoEmpleado::firstOrCreate(['id_empleado' => $empAdmin->id_empleado], [
            'fecha_inicio' => Carbon::now()->subYears(3), 'salario_pactado' => 25000, 'estado_contrato' => 'vigente'
        ]);

        $empCorral = Empleado::firstOrCreate(['dni' => '0801199512345'], [
            'nombres' => 'Carlos', 'apellidos' => 'López', 'telefono' => '88776655', 'fecha_ingreso' => Carbon::now()->subYears(1), 'id_cargo' => $cargoCorral->id_cargo
        ]);
        Usuario::firstOrCreate(['username' => 'corralero@agrogestor.com'], [
            'id_empleado' => $empCorral->id_empleado, 'id_rol' => $rolStaff->id_rol, 'password_hash' => Hash::make('password')
        ]);
        ContratoEmpleado::firstOrCreate(['id_empleado' => $empCorral->id_empleado], [
            'fecha_inicio' => Carbon::now()->subYears(1), 'salario_pactado' => 12000, 'estado_contrato' => 'vigente'
        ]);

        // 2. Catálogos Base (Especies, Razas, etc)
        $espBovino = Especie::firstOrCreate(['nombre_especie' => 'Bovino']);
        
        $razaHolstein = Raza::firstOrCreate(['nombre_raza' => 'Holstein'], ['id_especie' => $espBovino->id_especie]);
        $razaBrahman = Raza::firstOrCreate(['nombre_raza' => 'Brahman'], ['id_especie' => $espBovino->id_especie]);
        $razaPardo = Raza::firstOrCreate(['nombre_raza' => 'Pardo Suizo'], ['id_especie' => $espBovino->id_especie]);

        $propLeche = PropositoProductivo::firstOrCreate(['nombre_proposito' => 'Lechería']);
        $propEngorde = PropositoProductivo::firstOrCreate(['nombre_proposito' => 'Engorde']);
        $propDoble = PropositoProductivo::firstOrCreate(['nombre_proposito' => 'Doble Propósito']);

        $catTernero = CategoriaAnimal::firstOrCreate(['nombre_categoria' => 'Ternero/a'], ['id_especie' => $espBovino->id_especie, 'edad_min_meses' => 0, 'sexo_aplicable' => 'ambos']);
        $catVaquilla = CategoriaAnimal::firstOrCreate(['nombre_categoria' => 'Vaquilla'], ['id_especie' => $espBovino->id_especie, 'edad_min_meses' => 12, 'sexo_aplicable' => 'hembra']);
        $catVacaParida = CategoriaAnimal::firstOrCreate(['nombre_categoria' => 'Vaca Parida'], ['id_especie' => $espBovino->id_especie, 'edad_min_meses' => 24, 'sexo_aplicable' => 'hembra']);
        $catToro = CategoriaAnimal::firstOrCreate(['nombre_categoria' => 'Toro Reproductor'], ['id_especie' => $espBovino->id_especie, 'edad_min_meses' => 24, 'sexo_aplicable' => 'macho']);
        $catNovillo = CategoriaAnimal::firstOrCreate(['nombre_categoria' => 'Novillo'], ['id_especie' => $espBovino->id_especie, 'edad_min_meses' => 12, 'sexo_aplicable' => 'macho']);

        $loteOrdeno = Lote::firstOrCreate(['nombre_lote' => 'Área de Ordeño'], ['tipo_lote' => 'produccion']);
        $loteCrianza = Lote::firstOrCreate(['nombre_lote' => 'Corral de Crianza'], ['tipo_lote' => 'cria']);
        $loteEngorde = Lote::firstOrCreate(['nombre_lote' => 'Potrero Sur'], ['tipo_lote' => 'engorde']);

        Cliente::firstOrCreate(['dni_rtn' => '0801198511222'], ['nombre_cliente' => 'Carnicería El Buen Corte', 'telefono' => '22334455', 'direccion' => 'Mercado Central']);
        Cliente::firstOrCreate(['dni_rtn' => '0801199022333'], ['nombre_cliente' => 'Juan Ganadero', 'telefono' => '88990011', 'direccion' => 'Aldea Las Pilas']);
        
        TipoVenta::firstOrCreate(['nombre_tipo_venta' => 'Venta Individual']);
        TipoVenta::firstOrCreate(['nombre_tipo_venta' => 'Venta por Lote']);

        // 3. Inventario e Insumos
        $catAlimento = CategoriaInsumo::firstOrCreate(['nombre_categoria_insumo' => 'Alimentos']);
        $catMedicina = CategoriaInsumo::firstOrCreate(['nombre_categoria_insumo' => 'Medicamentos']);
        
        $uniSaco = UnidadMedida::firstOrCreate(['nombre_unidad' => 'Saco (100 lbs)', 'abreviatura' => 'saco']);
        $uniFrasco = UnidadMedida::firstOrCreate(['nombre_unidad' => 'Frasco (250 ml)', 'abreviatura' => 'ml']);

        $insumoCon = Insumo::firstOrCreate(['nombre_insumo' => 'Concentrado Lechero 20%'], [
            'id_categoria_insumo' => $catAlimento->id_categoria_insumo, 'id_unidad_medida' => $uniSaco->id_unidad_medida, 'stock_actual' => 0, 'stock_minimo' => 10, 'costo_unitario_promedio' => 450.00
        ]);
        $insumoDesp = Insumo::firstOrCreate(['nombre_insumo' => 'Ivermectina 1%'], [
            'id_categoria_insumo' => $catMedicina->id_categoria_insumo, 'id_unidad_medida' => $uniFrasco->id_unidad_medida, 'stock_actual' => 0, 'stock_minimo' => 5, 'costo_unitario_promedio' => 300.00
        ]);

        MovimientoInventario::create(['id_insumo' => $insumoCon->id_insumo, 'tipo_movimiento' => 'entrada', 'cantidad' => 50, 'costo_unitario' => 450.00, 'fecha_movimiento' => Carbon::now()->subDays(5), 'id_usuario' => 1]);
        MovimientoInventario::create(['id_insumo' => $insumoDesp->id_insumo, 'tipo_movimiento' => 'entrada', 'cantidad' => 20, 'costo_unitario' => 300.00, 'fecha_movimiento' => Carbon::now()->subDays(5), 'id_usuario' => 1]);

        // 4. Animales
        $animales = [
            ['arete' => 'HOL-001', 'alias' => 'La Pinta', 'id_raza' => $razaHolstein->id_raza, 'id_categoria' => $catVacaParida->id_categoria, 'id_proposito' => $propLeche->id_proposito, 'id_lote_actual' => $loteOrdeno->id_lote, 'sexo' => 'hembra', 'peso' => 1100],
            ['arete' => 'HOL-002', 'alias' => 'La Blanca', 'id_raza' => $razaHolstein->id_raza, 'id_categoria' => $catVacaParida->id_categoria, 'id_proposito' => $propLeche->id_proposito, 'id_lote_actual' => $loteOrdeno->id_lote, 'sexo' => 'hembra', 'peso' => 1050],
            ['arete' => 'BRA-001', 'alias' => 'El Pinto', 'id_raza' => $razaBrahman->id_raza, 'id_categoria' => $catNovillo->id_categoria, 'id_proposito' => $propEngorde->id_proposito, 'id_lote_actual' => $loteEngorde->id_lote, 'sexo' => 'macho', 'peso' => 600],
            ['arete' => 'BRA-002', 'alias' => 'Toro Bravo', 'id_raza' => $razaBrahman->id_raza, 'id_categoria' => $catToro->id_categoria, 'id_proposito' => $propDoble->id_proposito, 'id_lote_actual' => $loteCrianza->id_lote, 'sexo' => 'macho', 'peso' => 1500],
            ['arete' => 'PAR-001', 'alias' => 'Muñeca', 'id_raza' => $razaPardo->id_raza, 'id_categoria' => $catVaquilla->id_categoria, 'id_proposito' => $propDoble->id_proposito, 'id_lote_actual' => $loteCrianza->id_lote, 'sexo' => 'hembra', 'peso' => 700],
        ];

        foreach($animales as $a) {
            Animal::firstOrCreate(['arete' => $a['arete']], [
                'alias' => $a['alias'],
                'id_especie' => $espBovino->id_especie,
                'id_raza' => $a['id_raza'],
                'id_categoria' => $a['id_categoria'],
                'id_proposito' => $a['id_proposito'],
                'id_lote_actual' => $a['id_lote_actual'],
                'fecha_nacimiento' => Carbon::now()->subMonths(30),
                'sexo' => $a['sexo'],
                'peso_inicial' => $a['peso'],
                'estado_actual' => 'activo'
            ]);
        }
    }
}

