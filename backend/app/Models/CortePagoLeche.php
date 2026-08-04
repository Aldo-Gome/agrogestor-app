<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CortePagoLeche extends Model
{
    protected $table = 'corte_pago_leche';

    protected $primaryKey = 'id';

    protected $fillable = [
        'fecha_inicio',
        'fecha_fin',
        'precio_por_litro',
        'total_litros',
        'total_pagar',
        'estado_corte',
        'id_usuario_genero',
    ];

    public function usuarioGenero(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario_genero', 'id_usuario');
    }

    public function entregasLeche(): HasMany
    {
        return $this->hasMany(EntregaLeche::class, 'id_corte_pago_leche', 'id');
    }
}
