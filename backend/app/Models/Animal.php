<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Animal extends Model
{
    protected $table = 'animal';

    protected $primaryKey = 'id_animal';

    protected $fillable = [
        'arete',
        'alias',
        'id_especie',
        'id_raza',
        'id_proposito',
        'id_categoria',
        'sexo',
        'fecha_nacimiento',
        'peso_inicial',
        'id_madre',
        'id_padre',
        'id_lote_actual',
        'estado_actual',
    ];

    public function especie(): BelongsTo
    {
        return $this->belongsTo(Especie::class, 'id_especie', 'id_especie');
    }

    public function raza(): BelongsTo
    {
        return $this->belongsTo(Raza::class, 'id_raza', 'id_raza');
    }

    public function proposito(): BelongsTo
    {
        return $this->belongsTo(PropositoProductivo::class, 'id_proposito', 'id_proposito');
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(CategoriaAnimal::class, 'id_categoria', 'id_categoria');
    }

    public function madre(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'id_madre', 'id_animal');
    }

    public function padre(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'id_padre', 'id_animal');
    }

    public function loteActual(): BelongsTo
    {
        return $this->belongsTo(Lote::class, 'id_lote_actual', 'id_lote');
    }

    public function crias(): HasMany
    {
        return $this->hasMany(Animal::class, 'id_madre', 'id_animal');
    }

    public function historialLotes(): HasMany
    {
        return $this->hasMany(AnimalLoteHistorial::class, 'id_animal', 'id_animal');
    }
}
