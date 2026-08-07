<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContratoEmpleado extends Model
{
    protected $table = 'contrato_empleado';

    protected $primaryKey = 'id_contrato';

    protected $fillable = [
        'id_empleado',
        'fecha_inicio',
        'fecha_fin',
        'tipo_contrato',
        'salario_pactado',
        'estado_contrato',
    ];

    public function empleado(): BelongsTo
    {
        return $this->belongsTo(Empleado::class, 'id_empleado', 'id_empleado');
    }
}
