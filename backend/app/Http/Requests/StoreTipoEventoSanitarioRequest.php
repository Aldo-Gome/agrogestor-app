<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTipoEventoSanitarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_evento'    => 'required|string|max:60|unique:tipo_evento_sanitario,nombre_evento',
            'estado_tipo_evento' => 'sometimes|in:activo,inactivo',
        ];
    }
}
