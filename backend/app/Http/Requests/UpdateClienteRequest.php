<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateClienteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_cliente' => 'sometimes|string|max:120',
            'dni_rtn'        => 'nullable|string|max:20',
            'telefono'       => 'nullable|string|max:20',
            'direccion'      => 'nullable|string|max:200',
            'estado_cliente' => 'sometimes|in:activo,inactivo',
        ];
    }
}
