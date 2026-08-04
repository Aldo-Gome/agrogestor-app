<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBitacoraAlimentacionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha'                    => 'required|date',
            'id_lote'                  => 'nullable|integer|exists:lote,id_lote',
            'id_empleado_responsable'  => 'required|integer|exists:empleado,id_empleado',
            'observacion'              => 'nullable|string|max:200',
            'detalles'                 => 'required|array|min:1',
            'detalles.*.id_animal'              => 'required|integer|exists:animal,id_animal',
            'detalles.*.id_insumo'              => 'required|integer|exists:insumo,id_insumo',
            'detalles.*.cantidad_suministrada'  => 'required|numeric|min:0.01',
        ];
    }
}
