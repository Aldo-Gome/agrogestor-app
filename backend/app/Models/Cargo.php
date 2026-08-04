<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cargo extends Model
{
    protected $table = 'cargo';

    protected $primaryKey = 'id_cargo';

    protected $fillable = [
        'nombre_cargo',
        'salario_base',
        'estado_cargo',
    ];

    public function empleados(): HasMany
    {
        return $this->hasMany(Empleado::class, 'id_cargo', 'id_cargo');
    }
}
