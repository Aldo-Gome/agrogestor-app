<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BitacoraAlimentacion extends Model
{
    protected $table = 'bitacora_alimentacion';

    protected $primaryKey = 'id';

    protected $fillable = [
        'fecha',
        'id_lote',
        'id_empleado_responsable',
        'observacion',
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

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleAlimentacion::class, 'id_bitacora_alimentacion', 'id');
    }
}
