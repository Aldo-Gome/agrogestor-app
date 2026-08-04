<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Insumo extends Model
{
    protected $table = 'insumo';

    protected $primaryKey = 'id_insumo';

    protected $fillable = [
        'nombre_insumo',
        'id_categoria_insumo',
        'id_unidad_medida',
        'stock_actual',
        'stock_minimo',
        'costo_unitario_promedio',
        'estado_insumo',
    ];

    public function categoriaInsumo(): BelongsTo
    {
        return $this->belongsTo(CategoriaInsumo::class, 'id_categoria_insumo', 'id_categoria_insumo');
    }

    public function unidadMedida(): BelongsTo
    {
        return $this->belongsTo(UnidadMedida::class, 'id_unidad_medida', 'id_unidad_medida');
    }

    public function movimientosInventario(): HasMany
    {
        return $this->hasMany(MovimientoInventario::class, 'id_insumo', 'id_insumo');
    }
}
