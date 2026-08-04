<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEntregaLecheRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha'                    => 'required|date',
            'id_lote'                  => 'required|integer|exists:lote,id_lote',
            'turno'                    => 'required|in:manana,tarde',
            'id_empleado_responsable'  => 'required|integer|exists:empleado,id_empleado',
            'detalles'                 => 'required|array|min:1',
            'detalles.*.id_animal'          => 'required|integer|exists:animal,id_animal',
            'detalles.*.litros_producidos'  => 'required|numeric|min:0.01',
        ];
    }
}
