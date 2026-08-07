<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreVentaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha_venta'              => 'required|date',
            'id_cliente'               => 'required|integer|exists:cliente,id_cliente',
            'id_tipo_venta'            => 'required|integer|exists:tipo_venta,id_tipo_venta',
            'id_empleado_responsable'  => 'required|integer|exists:empleado,id_empleado',
            'precio_por_libra'         => 'nullable|numeric|min:0|required_without:precio_global|prohibits:precio_global',
            'precio_global'            => 'nullable|numeric|min:0|required_without:precio_por_libra|prohibits:precio_por_libra',
            'detalles'                 => 'required|array|min:1',
            'detalles.*.id_animal'     => 'required|integer|exists:animal,id_animal',
            'detalles.*.peso_animal'   => 'required|numeric|min:0.01',
        ];
    }
}
