<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('lote');

        return [
            'nombre_lote' => "sometimes|string|max:60|unique:lote,nombre_lote,{$id},id_lote",
            'ubicacion'   => 'nullable|string|max:150',
            'capacidad'   => 'nullable|integer|min:1',
            'tipo_lote'   => 'sometimes|in:produccion,engorde,cria,cuarentena,venta',
            'estado_lote' => 'sometimes|in:activo,inactivo',
        ];
    }
}
