<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTipoVentaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('tipos_venta');

        return [
            'nombre_tipo_venta' => "sometimes|string|max:40|unique:tipo_venta,nombre_tipo_venta,{$id},id_tipo_venta",
            'estado_tipo_venta' => 'sometimes|in:activo,inactivo',
        ];
    }
}
