<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TipoVenta extends Model
{
    protected $table = 'tipo_venta';

    protected $primaryKey = 'id_tipo_venta';

    protected $fillable = [
        'nombre_tipo_venta',
        'estado_tipo_venta',
    ];

    public function ventas(): HasMany
    {
        return $this->hasMany(Venta::class, 'id_tipo_venta', 'id_tipo_venta');
    }
}
