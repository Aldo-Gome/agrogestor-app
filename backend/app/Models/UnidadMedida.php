<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnidadMedida extends Model
{
    protected $table = 'unidad_medida';

    protected $primaryKey = 'id_unidad_medida';

    protected $fillable = [
        'nombre_unidad',
        'abreviatura',
        'estado_unidad_medida',
    ];

    public function insumos(): HasMany
    {
        return $this->hasMany(Insumo::class, 'id_unidad_medida', 'id_unidad_medida');
    }
}
