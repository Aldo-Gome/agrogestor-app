<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Raza extends Model
{
    protected $table = 'raza';

    protected $primaryKey = 'id_raza';

    protected $fillable = [
        'id_especie',
        'nombre_raza',
        'estado_raza',
    ];

    public function especie(): BelongsTo
    {
        return $this->belongsTo(Especie::class, 'id_especie', 'id_especie');
    }

    public function animales(): HasMany
    {
        return $this->hasMany(Animal::class, 'id_raza', 'id_raza');
    }
}
