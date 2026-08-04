<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAnimalLoteHistorialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_animal'            => 'required|integer|exists:animal,id_animal',
            'id_lote'              => 'required|integer|exists:lote,id_lote',
            'fecha_ingreso'        => 'required|date',
            'fecha_salida'         => 'nullable|date|after_or_equal:fecha_ingreso',
            'motivo_salida'        => 'nullable|string|max:150',
            'id_empleado_registro' => 'required|integer|exists:empleado,id_empleado',
        ];
    }
}
