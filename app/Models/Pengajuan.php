<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Pengajuan extends Model
{
    use HasFactory;

    protected $table = 'pengajuan';

    protected $fillable = [
        'warga_id',
        'bansos_id',
        'tanggal_pengajuan',
        'status',
        'keterangan_admin',
        'dokumen_pendukung',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_pengajuan' => 'date',
        ];
    }

    public function warga(): BelongsTo
    {
        return $this->belongsTo(Warga::class);
    }

    public function jenisBansos(): BelongsTo
    {
        return $this->belongsTo(JenisBansos::class, 'bansos_id');
    }

    public function penyaluran(): HasOne
    {
        return $this->hasOne(Penyaluran::class);
    }

    public function details(): HasMany
    {
        return $this->hasMany(PengajuanDetail::class);
    }
}
