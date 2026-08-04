<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInsumoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_insumo'           => 'required|string|max:100',
            'id_categoria_insumo'     => 'required|integer|exists:categoria_insumo,id_categoria_insumo',
            'id_unidad_medida'        => 'required|integer|exists:unidad_medida,id_unidad_medida',
            'stock_actual'            => 'sometimes|numeric|min:0',
            'stock_minimo'            => 'sometimes|numeric|min:0',
            'costo_unitario_promedio' => 'sometimes|numeric|min:0',
            'estado_insumo'           => 'sometimes|in:activo,inactivo',
        ];
    }
}
