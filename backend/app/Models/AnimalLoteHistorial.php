<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnimalLoteHistorial extends Model
{
    protected $table = 'animal_lote_historial';

    protected $primaryKey = 'id';

    protected $fillable = [
        'id_animal',
        'id_lote',
        'fecha_ingreso',
        'fecha_salida',
        'motivo_salida',
        'id_empleado_registro',
    ];

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'id_animal', 'id_animal');
    }

    public function lote(): BelongsTo
    {
        return $this->belongsTo(Lote::class, 'id_lote', 'id_lote');
    }

    public function empleadoRegistro(): BelongsTo
    {
        return $this->belongsTo(Empleado::class, 'id_empleado_registro', 'id_empleado');
    }
}
