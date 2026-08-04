<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BitacoraSanidad extends Model
{
    protected $table = 'bitacora_sanidad';

    protected $primaryKey = 'id';

    protected $fillable = [
        'fecha',
        'id_tipo_evento_sanitario',
        'id_empleado_responsable',
        'observacion_general',
        'estado',
    ];

    public function tipoEvento(): BelongsTo
    {
        return $this->belongsTo(TipoEventoSanitario::class, 'id_tipo_evento_sanitario', 'id_tipo_evento_sanitario');
    }

    public function empleadoResponsable(): BelongsTo
    {
        return $this->belongsTo(Empleado::class, 'id_empleado_responsable', 'id_empleado');
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleSanidad::class, 'id_bitacora_sanidad', 'id');
    }
}
