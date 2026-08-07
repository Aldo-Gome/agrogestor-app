<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PropositoProductivo extends Model
{
    protected $table = 'proposito_productivo';

    protected $primaryKey = 'id_proposito';

    protected $fillable = [
        'nombre_proposito',
        'estado_proposito',
    ];

    public function animales(): HasMany
    {
        return $this->hasMany(Animal::class, 'id_proposito', 'id_proposito');
    }
}
