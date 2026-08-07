<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetalleAlimentacion extends Model
{
    protected $table = 'detalle_alimentacion';

    protected $primaryKey = 'id';

    protected $fillable = [
        'id_bitacora_alimentacion',
        'id_animal',
        'id_insumo',
        'cantidad_suministrada',
    ];

    public function bitacoraAlimentacion(): BelongsTo
    {
        return $this->belongsTo(BitacoraAlimentacion::class, 'id_bitacora_alimentacion', 'id');
    }

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'id_animal', 'id_animal');
    }

    public function insumo(): BelongsTo
    {
        return $this->belongsTo(Insumo::class, 'id_insumo', 'id_insumo');
    }
}
