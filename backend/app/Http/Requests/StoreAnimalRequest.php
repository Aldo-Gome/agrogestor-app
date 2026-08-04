<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'arete'            => 'nullable|string|max:30|unique:animal,arete',
            'alias'            => 'nullable|string|max:60',
            'id_especie'       => 'required|integer|exists:especie,id_especie',
            'id_raza'          => 'required|integer|exists:raza,id_raza',
            'id_proposito'     => 'required|integer|exists:proposito_productivo,id_proposito',
            'id_categoria'     => 'required|integer|exists:categoria_animal,id_categoria',
            'sexo'             => 'required|in:macho,hembra',
            'fecha_nacimiento' => 'required|date',
            'peso_inicial'     => 'required|numeric|min:0|max:999999.99',
            'id_madre'         => 'nullable|integer|exists:animal,id_animal',
            'id_padre'         => 'nullable|integer|exists:animal,id_animal',
        ];
    }
}
