<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CategoriaAnimal extends Model
{
    protected $table = 'categoria_animal';

    protected $primaryKey = 'id_categoria';

    protected $fillable = [
        'id_especie',
        'nombre_categoria',
        'edad_min_meses',
        'edad_max_meses',
        'sexo_aplicable',
        'estado_categoria',
    ];

    public function especie(): BelongsTo
    {
        return $this->belongsTo(Especie::class, 'id_especie', 'id_especie');
    }

    public function animales(): HasMany
    {
        return $this->hasMany(Animal::class, 'id_categoria', 'id_categoria');
    }
}
