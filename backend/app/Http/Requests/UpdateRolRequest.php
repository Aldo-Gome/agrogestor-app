<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('role');

        return [
            'nombre_rol'      => "sometimes|string|max:50|unique:rol,nombre_rol,{$id},id_rol",
            'descripcion_rol' => 'nullable|string|max:150',
            'estado_rol'      => 'sometimes|in:activo,inactivo',
        ];
    }
}
