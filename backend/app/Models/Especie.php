<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Especie extends Model
{
    protected $table = 'especie';

    protected $primaryKey = 'id_especie';

    protected $fillable = [
        'nombre_especie',
        'estado_especie',
    ];

    public function razas(): HasMany
    {
        return $this->hasMany(Raza::class, 'id_especie', 'id_especie');
    }

    public function categoriasAnimales(): HasMany
    {
        return $this->hasMany(CategoriaAnimal::class, 'id_especie', 'id_especie');
    }

    public function animales(): HasMany
    {
        return $this->hasMany(Animal::class, 'id_especie', 'id_especie');
    }
}
