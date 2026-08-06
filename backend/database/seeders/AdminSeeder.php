<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Crear o recuperar el Rol
        $rol = DB::table('rol')->where('nombre_rol', 'Administrador')->first();
        
        $idRol = $rol ? $rol->id_rol : DB::table('rol')->insertGetId([
            'nombre_rol' => 'Administrador',
            'estado_rol' => 'activo',
            'created_at' => now(),
            'updated_at' => now(),
        ], 'id_rol');

        // 2. Crear o recuperar el Cargo
        $cargo = DB::table('cargo')->where('nombre_cargo', 'Gerente/Propietario')->first();
        
        $idCargo = $cargo ? $cargo->id_cargo : DB::table('cargo')->insertGetId([
            'nombre_cargo' => 'Gerente/Propietario',
            'estado_cargo' => 'activo',
            'created_at' => now(),
            'updated_at' => now(),
        ], 'id_cargo');

        // 3. Crear o recuperar el Empleado
        $empleado = DB::table('empleado')->where('dni', '0801-2000-00001')->first();
        
        $idEmpleado = $empleado ? $empleado->id_empleado : DB::table('empleado')->insertGetId([
            'nombres' => 'Aldo',
            'apellidos' => 'Gomez',
            'dni' => '0801-2000-00001',
            'telefono' => null,
            'direccion' => null,
            'fecha_nacimiento' => '1995-01-01',
            'fecha_ingreso' => now()->toDateString(),
            'id_cargo' => $idCargo,
            'estado_empleado' => 'activo',
            'created_at' => now(),
            'updated_at' => now(),
        ], 'id_empleado');

        // 4. Crear el Usuario solo si no existe previamente
        $usuario = DB::table('usuario')->where('username', 'admin')->first();
        
        if (!$usuario) {
            DB::table('usuario')->insert([
                'id_empleado' => $idEmpleado,
                'username' => 'admin',
                'password_hash' => Hash::make('admin123'),
                'id_rol' => $idRol,
                'estado_usuario' => 'activo',
                'ultimo_acceso' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}