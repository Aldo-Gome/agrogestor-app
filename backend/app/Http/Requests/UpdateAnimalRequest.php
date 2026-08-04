<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('animale');

        return [
            'arete'        => "nullable|string|max:30|unique:animal,arete,{$id},id_animal",
            'alias'        => 'nullable|string|max:60',
            'id_categoria' => 'sometimes|integer|exists:categoria_animal,id_categoria',
            'peso_inicial' => 'sometimes|numeric|min:0|max:999999.99',
        ];
    }
}
