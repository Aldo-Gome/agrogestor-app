<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUnidadMedidaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('unidades_medida');

        return [
            'nombre_unidad'        => "sometimes|string|max:40|unique:unidad_medida,nombre_unidad,{$id},id_unidad_medida",
            'abreviatura'          => 'sometimes|string|max:10',
            'estado_unidad_medida' => 'sometimes|in:activo,inactivo',
        ];
    }
}
