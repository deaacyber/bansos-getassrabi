<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Warga extends Model
{
    use HasFactory;

    protected $table = 'warga';

    protected $fillable = [
        'user_id',
        'nik',
        'nama_lengkap',
        'alamat',
        'penghasilan',
        'jumlah_tanggungan',
        'foto_ktp',
        'foto_rumah',
    ];

    protected function casts(): array
    {
        return [
            'penghasilan' => 'decimal:2',
            'jumlah_tanggungan' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pengajuan(): HasMany
    {
        return $this->hasMany(Pengajuan::class);
    }
}
