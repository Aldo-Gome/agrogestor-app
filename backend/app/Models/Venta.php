<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Venta extends Model
{
    protected $table = 'venta';

    protected $primaryKey = 'id';

    protected $fillable = [
        'fecha_venta',
        'id_cliente',
        'id_tipo_venta',
        'id_empleado_responsable',
        'precio_por_libra',
        'precio_global',
        'peso_total',
        'total_venta',
        'estado_venta',
    ];

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class, 'id_cliente', 'id_cliente');
    }

    public function tipoVenta(): BelongsTo
    {
        return $this->belongsTo(TipoVenta::class, 'id_tipo_venta', 'id_tipo_venta');
    }

    public function empleadoResponsable(): BelongsTo
    {
        return $this->belongsTo(Empleado::class, 'id_empleado_responsable', 'id_empleado');
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleVenta::class, 'id_venta', 'id');
    }
}
