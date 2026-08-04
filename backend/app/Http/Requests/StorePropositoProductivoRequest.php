<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePropositoProductivoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre_proposito' => 'required|string|max:40|unique:proposito_productivo,nombre_proposito',
            'estado_proposito' => 'sometimes|in:activo,inactivo',
        ];
    }
}
