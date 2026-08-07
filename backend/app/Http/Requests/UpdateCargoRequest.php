<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCargoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('cargo');

        return [
            'nombre_cargo' => "sometimes|string|max:80|unique:cargo,nombre_cargo,{$id},id_cargo",
            'salario_base' => 'sometimes|numeric|min:0',
            'estado_cargo' => 'sometimes|in:activo,inactivo',
        ];
    }
}
