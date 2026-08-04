<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lote extends Model
{
    protected $table = 'lote';

    protected $primaryKey = 'id_lote';

    protected $fillable = [
        'nombre_lote',
        'ubicacion',
        'capacidad',
        'tipo_lote',
        'estado_lote',
    ];

    public function animalesActuales(): HasMany
    {
        return $this->hasMany(Animal::class, 'id_lote_actual', 'id_lote');
    }

    public function historialAnimales(): HasMany
    {
        return $this->hasMany(AnimalLoteHistorial::class, 'id_lote', 'id_lote');
    }

    public function bitacorasAlimentacion(): HasMany
    {
        return $this->hasMany(BitacoraAlimentacion::class, 'id_lote', 'id_lote');
    }

    public function entregasLeche(): HasMany
    {
        return $this->hasMany(EntregaLeche::class, 'id_lote', 'id_lote');
    }
}
