<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBitacoraSanidadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha'                    => 'required|date',
            'id_tipo_evento_sanitario' => 'required|integer|exists:tipo_evento_sanitario,id_tipo_evento_sanitario',
            'id_empleado_responsable'  => 'required|integer|exists:empleado,id_empleado',
            'observacion_general'      => 'nullable|string|max:200',
            'detalles'                 => 'required|array|min:1',
            'detalles.*.id_animal'          => 'required|integer|exists:animal,id_animal',
            'detalles.*.id_insumo'          => 'nullable|integer|exists:insumo,id_insumo',
            'detalles.*.dosis_aplicada'     => 'nullable|numeric|min:0',
            'detalles.*.proxima_aplicacion' => 'nullable|date',
            'detalles.*.observacion'        => 'nullable|string|max:200',
        ];
    }
}
