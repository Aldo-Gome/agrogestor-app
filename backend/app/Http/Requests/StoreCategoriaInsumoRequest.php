<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCategoriaInsumoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_categoria_insumo'  => 'required|string|max:50|unique:categoria_insumo,nombre_categoria_insumo',
            'estado_categoria_insumo'  => 'sometimes|in:activo,inactivo',
        ];
    }
}
