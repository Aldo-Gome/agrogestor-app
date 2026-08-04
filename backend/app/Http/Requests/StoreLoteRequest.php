<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_lote' => 'required|string|max:60|unique:lote,nombre_lote',
            'ubicacion'   => 'nullable|string|max:150',
            'capacidad'   => 'nullable|integer|min:1',
            'tipo_lote'   => 'required|in:produccion,engorde,cria,cuarentena,venta',
            'estado_lote' => 'sometimes|in:activo,inactivo',
        ];
    }
}
