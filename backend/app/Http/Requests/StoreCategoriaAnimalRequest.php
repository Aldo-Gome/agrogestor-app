<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCategoriaAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_especie'        => 'required|integer|exists:especie,id_especie',
            'nombre_categoria'  => 'required|string|max:50',
            'edad_min_meses'    => 'required|integer|min:0',
            'edad_max_meses'    => 'nullable|integer|min:0',
            'sexo_aplicable'    => 'required|in:macho,hembra,ambos',
            'estado_categoria'  => 'sometimes|in:activo,inactivo',
        ];
    }
}
