<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_rol'      => 'required|string|max:50|unique:rol,nombre_rol',
            'descripcion_rol' => 'nullable|string|max:150',
            'estado_rol'      => 'sometimes|in:activo,inactivo',
        ];
    }
}
