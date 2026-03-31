<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JenisBansos extends Model
{
    use HasFactory;

    protected $table = 'jenis_bansos';

    protected $fillable = [
        'nama_bansos',
        'deskripsi',
        'kuota',
        'anggaran_per_orang',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'kuota' => 'integer',
            'anggaran_per_orang' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function pengajuan(): HasMany
    {
        return $this->hasMany(Pengajuan::class, 'bansos_id');
    }
}
