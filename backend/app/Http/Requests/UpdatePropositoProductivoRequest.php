<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePropositoProductivoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('proposito');

        return [
            'nombre_proposito' => "sometimes|string|max:40|unique:proposito_productivo,nombre_proposito,{$id},id_proposito",
            'estado_proposito' => 'sometimes|in:activo,inactivo',
        ];
    }
}
