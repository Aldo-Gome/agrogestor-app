<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Empleado extends Model
{
    protected $table = 'empleado';

    protected $primaryKey = 'id_empleado';

    protected $fillable = [
        'nombres',
        'apellidos',
        'dni',
        'telefono',
        'direccion',
        'fecha_nacimiento',
        'fecha_ingreso',
        'id_cargo',
        'estado_empleado',
    ];

    public function cargo(): BelongsTo
    {
        return $this->belongsTo(Cargo::class, 'id_cargo', 'id_cargo');
    }

    public function usuario(): HasOne
    {
        return $this->hasOne(Usuario::class, 'id_empleado', 'id_empleado');
    }

    public function contratos(): HasMany
    {
        return $this->hasMany(ContratoEmpleado::class, 'id_empleado', 'id_empleado');
    }
}
