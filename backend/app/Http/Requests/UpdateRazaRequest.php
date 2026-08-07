<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRazaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_especie'  => 'sometimes|integer|exists:especie,id_especie',
            'nombre_raza' => 'sometimes|string|max:60',
            'estado_raza' => 'sometimes|in:activo,inactivo',
        ];
    }
}
