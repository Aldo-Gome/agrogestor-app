<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreContratoEmpleadoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_empleado'     => 'required|integer|exists:empleado,id_empleado',
            'fecha_inicio'    => 'required|date',
            'fecha_fin'       => 'nullable|date|after_or_equal:fecha_inicio',
            'tipo_contrato'   => 'required|in:indefinido,temporal,por_obra',
            'salario_pactado' => 'required|numeric|min:0',
            'estado_contrato' => 'sometimes|in:vigente,finalizado,anulado',
        ];
    }
}
