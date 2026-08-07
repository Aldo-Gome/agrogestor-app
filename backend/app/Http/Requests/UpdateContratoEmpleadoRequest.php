<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateContratoEmpleadoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha_inicio'    => 'sometimes|date',
            'fecha_fin'       => 'nullable|date|after_or_equal:fecha_inicio',
            'tipo_contrato'   => 'sometimes|in:indefinido,temporal,por_obra',
            'salario_pactado' => 'sometimes|numeric|min:0',
            'estado_contrato' => 'sometimes|in:vigente,finalizado,anulado',
        ];
    }
}
