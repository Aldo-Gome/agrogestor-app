<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMovimientoInventarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_insumo'        => 'required|integer|exists:insumo,id_insumo',
            'tipo_movimiento'  => 'required|in:entrada,salida,ajuste',
            'cantidad'         => 'required|numeric|min:0.01',
            'costo_unitario'   => 'required|numeric|min:0',
            'fecha_movimiento' => 'sometimes|date',
            'origen_modulo'    => 'required|in:compra,alimentacion,sanidad,ajuste_manual,venta',
            'referencia_id'    => 'nullable|integer',
            'id_usuario'       => 'required|integer|exists:usuario,id_usuario',
            'observacion'      => 'nullable|string|max:200',
        ];
    }
}
