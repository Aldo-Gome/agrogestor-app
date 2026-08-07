<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEmpleadoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('empleado');

        return [
            'nombres'          => 'sometimes|string|max:100',
            'apellidos'        => 'sometimes|string|max:100',
            'dni'              => "sometimes|string|max:20|unique:empleado,dni,{$id},id_empleado",
            'telefono'         => 'nullable|string|max:20',
            'direccion'        => 'nullable|string|max:200',
            'fecha_nacimiento' => 'nullable|date',
            'fecha_ingreso'    => 'sometimes|date',
            'id_cargo'         => 'sometimes|integer|exists:cargo,id_cargo',
            'estado_empleado'  => 'sometimes|in:activo,inactivo',
        ];
    }
}
