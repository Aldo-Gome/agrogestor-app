<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TestDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\Cliente::firstOrCreate(['nombre_cliente' => 'Juan Pérez'], [
            'dni_rtn' => '0801199012345',
            'telefono' => '9988-7766',
            'direccion' => 'Mercado Central, Choluteca',
        ]);

        \App\Models\TipoVenta::firstOrCreate(['nombre_tipo_venta' => 'Venta en Pie']);
        \App\Models\TipoVenta::firstOrCreate(['nombre_tipo_venta' => 'Venta por Canal']);

        $cargo = \App\Models\Cargo::firstOrCreate(['nombre_cargo' => 'Vendedor'], ['salario_base' => 15000]);
        \App\Models\Empleado::firstOrCreate(['dni' => '0801198511222'], [
            'nombres' => 'Carlos',
            'apellidos' => 'Mendoza',
            'telefono' => '9900-1122',
            'fecha_ingreso' => '2023-01-15',
            'id_cargo' => $cargo->id_cargo,
        ]);

        $especie = \App\Models\Especie::firstOrCreate(['nombre_especie' => 'Bovino']);
        $raza = \App\Models\Raza::firstOrCreate(['nombre_raza' => 'Brahman'], ['id_especie' => $especie->id_especie]);
        $categoria = \App\Models\CategoriaAnimal::firstOrCreate(['nombre_categoria' => 'Novillo'], [
            'id_especie' => $especie->id_especie,
            'edad_min_meses' => 12,
            'sexo_aplicable' => 'macho'
        ]);
        $proposito = \App\Models\PropositoProductivo::firstOrCreate(['nombre_proposito' => 'Engorde']);
        $lote = \App\Models\Lote::firstOrCreate(['nombre_lote' => 'Potrero 1'], ['tipo_lote' => 'engorde']);

        \App\Models\Animal::firstOrCreate(['arete' => 'BR-001'], [
            'alias' => 'El Pinto',
            'id_especie' => $especie->id_especie,
            'id_raza' => $raza->id_raza,
            'id_categoria' => $categoria->id_categoria,
            'id_proposito' => $proposito->id_proposito,
            'id_lote_actual' => $lote->id_lote,
            'fecha_nacimiento' => '2024-05-10',
            'sexo' => 'macho',
            'peso_inicial' => 550.00,
            'estado_actual' => 'activo'
        ]);

        \App\Models\Animal::firstOrCreate(['arete' => 'BR-002'], [
            'alias' => 'El Colorado',
            'id_especie' => $especie->id_especie,
            'id_raza' => $raza->id_raza,
            'id_categoria' => $categoria->id_categoria,
            'id_proposito' => $proposito->id_proposito,
            'id_lote_actual' => $lote->id_lote,
            'fecha_nacimiento' => '2024-06-15',
            'sexo' => 'macho',
            'peso_inicial' => 600.00,
            'estado_actual' => 'activo'
        ]);
    }
}
