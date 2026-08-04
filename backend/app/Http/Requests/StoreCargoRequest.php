<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCargoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_cargo' => 'required|string|max:80|unique:cargo,nombre_cargo',
            'salario_base' => 'required|numeric|min:0',
            'estado_cargo' => 'sometimes|in:activo,inactivo',
        ];
    }
}
