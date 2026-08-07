<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTipoVentaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_tipo_venta'  => 'required|string|max:40|unique:tipo_venta,nombre_tipo_venta',
            'estado_tipo_venta'  => 'sometimes|in:activo,inactivo',
        ];
    }
}
