<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEspecieRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('especie');

        return [
            'nombre_especie' => "sometimes|string|max:50|unique:especie,nombre_especie,{$id},id_especie",
            'estado_especie' => 'sometimes|in:activo,inactivo',
        ];
    }
}
