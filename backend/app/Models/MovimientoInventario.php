<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MovimientoInventario extends Model
{
    protected $table = 'movimiento_inventario';

    protected $primaryKey = 'id';

    protected $fillable = [
        'id_insumo',
        'tipo_movimiento',
        'cantidad',
        'costo_unitario',
        'fecha_movimiento',
        'origen_modulo',
        'referencia_id',
        'id_usuario',
        'observacion',
    ];

    public function insumo(): BelongsTo
    {
        return $this->belongsTo(Insumo::class, 'id_insumo', 'id_insumo');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }
}
