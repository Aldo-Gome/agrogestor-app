<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetalleSanidad extends Model
{
    protected $table = 'detalle_sanidad';

    protected $primaryKey = 'id';

    protected $fillable = [
        'id_bitacora_sanidad',
        'id_animal',
        'id_insumo',
        'dosis_aplicada',
        'proxima_aplicacion',
        'observacion',
    ];

    public function bitacoraSanidad(): BelongsTo
    {
        return $this->belongsTo(BitacoraSanidad::class, 'id_bitacora_sanidad', 'id');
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
