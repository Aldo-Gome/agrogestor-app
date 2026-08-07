<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TipoEventoSanitario extends Model
{
    protected $table = 'tipo_evento_sanitario';

    protected $primaryKey = 'id_tipo_evento_sanitario';

    protected $fillable = [
        'nombre_evento',
        'estado_tipo_evento',
    ];

    public function bitacorasSanidad(): HasMany
    {
        return $this->hasMany(BitacoraSanidad::class, 'id_tipo_evento_sanitario', 'id_tipo_evento_sanitario');
    }
}
