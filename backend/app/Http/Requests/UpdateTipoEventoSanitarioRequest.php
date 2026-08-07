<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTipoEventoSanitarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('tipos_evento_sanitario');

        return [
            'nombre_evento'      => "sometimes|string|max:60|unique:tipo_evento_sanitario,nombre_evento,{$id},id_tipo_evento_sanitario",
            'estado_tipo_evento' => 'sometimes|in:activo,inactivo',
        ];
    }
}
