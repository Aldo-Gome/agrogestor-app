<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetalleEntregaLeche extends Model
{
    protected $table = 'detalle_entrega_leche';

    protected $primaryKey = 'id';

    protected $fillable = [
        'id_entrega_leche',
        'id_animal',
        'litros_producidos',
    ];

    public function entregaLeche(): BelongsTo
    {
        return $this->belongsTo(EntregaLeche::class, 'id_entrega_leche', 'id');
    }

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'id_animal', 'id_animal');
    }
}
