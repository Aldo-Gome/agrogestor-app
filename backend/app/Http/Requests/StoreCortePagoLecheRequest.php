<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCortePagoLecheRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha_inicio'     => 'required|date',
            'fecha_fin'        => 'required|date|after_or_equal:fecha_inicio',
            'precio_por_litro' => 'required|numeric|min:0.01',
            'id_usuario'       => 'required|integer|exists:usuario,id_usuario',
        ];
    }
}
