<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCategoriaInsumoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('categorias_insumo');

        return [
            'nombre_categoria_insumo' => "sometimes|string|max:50|unique:categoria_insumo,nombre_categoria_insumo,{$id},id_categoria_insumo",
            'estado_categoria_insumo' => 'sometimes|in:activo,inactivo',
        ];
    }
}
