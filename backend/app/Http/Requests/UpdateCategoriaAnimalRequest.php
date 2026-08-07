<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCategoriaAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_especie'        => 'sometimes|integer|exists:especie,id_especie',
            'nombre_categoria'  => 'sometimes|string|max:50',
            'edad_min_meses'    => 'sometimes|integer|min:0',
            'edad_max_meses'    => 'nullable|integer|min:0',
            'sexo_aplicable'    => 'sometimes|in:macho,hembra,ambos',
            'estado_categoria'  => 'sometimes|in:activo,inactivo',
        ];
    }
}
