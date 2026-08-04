<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreUnidadMedidaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_unidad'        => 'required|string|max:40|unique:unidad_medida,nombre_unidad',
            'abreviatura'          => 'required|string|max:10',
            'estado_unidad_medida' => 'sometimes|in:activo,inactivo',
        ];
    }
}
