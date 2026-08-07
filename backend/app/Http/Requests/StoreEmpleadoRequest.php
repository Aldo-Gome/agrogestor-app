<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEmpleadoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombres'          => 'required|string|max:100',
            'apellidos'        => 'required|string|max:100',
            'dni'              => 'required|string|max:20|unique:empleado,dni',
            'telefono'         => 'nullable|string|max:20',
            'direccion'        => 'nullable|string|max:200',
            'fecha_nacimiento' => 'nullable|date',
            'fecha_ingreso'    => 'required|date',
            'id_cargo'         => 'required|integer|exists:cargo,id_cargo',
            'estado_empleado'  => 'sometimes|in:activo,inactivo',
        ];
    }
}
