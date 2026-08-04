<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEspecieRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_especie' => 'required|string|max:50|unique:especie,nombre_especie',
            'estado_especie' => 'sometimes|in:activo,inactivo',
        ];
    }
}
