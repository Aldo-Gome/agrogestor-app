<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CategoriaInsumo extends Model
{
    protected $table = 'categoria_insumo';

    protected $primaryKey = 'id_categoria_insumo';

    protected $fillable = [
        'nombre_categoria_insumo',
        'estado_categoria_insumo',
    ];

    public function insumos(): HasMany
    {
        return $this->hasMany(Insumo::class, 'id_categoria_insumo', 'id_categoria_insumo');
    }
}
