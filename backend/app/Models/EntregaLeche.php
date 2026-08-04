<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EntregaLeche extends Model
{
    protected $table = 'entrega_leche';

    protected $primaryKey = 'id';

    protected $fillable = [
        'fecha',
        'id_lote',
        'turno',
        'litros_totales',
        'id_empleado_responsable',
        'id_corte_pago_leche',
        'estado',
    ];

    public function lote(): BelongsTo
    {
        return $this->belongsTo(Lote::class, 'id_lote', 'id_lote');
    }

    public function empleadoResponsable(): BelongsTo
    {
        return $this->belongsTo(Empleado::class, 'id_empleado_responsable', 'id_empleado');
    }

    public function cortePagoLeche(): BelongsTo
    {
        return $this->belongsTo(CortePagoLeche::class, 'id_corte_pago_leche', 'id');
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleEntregaLeche::class, 'id_entrega_leche', 'id');
    }
}
