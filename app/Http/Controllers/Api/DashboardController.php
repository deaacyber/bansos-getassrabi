<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JenisBansos;
use App\Models\Pengajuan;
use App\Models\Penyaluran;
use App\Models\Warga;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $totalWarga = Warga::count();
        $totalBansos = JenisBansos::where('is_active', true)->count();
        $totalPengajuan = Pengajuan::count();
        $pengajuanPending = Pengajuan::where('status', 'pending')->count();
        $pengajuanDisetujui = Pengajuan::where('status', 'disetujui')->count();
        $pengajuanDitolak = Pengajuan::where('status', 'ditolak')->count();
        $totalPenyaluran = Penyaluran::count();

        $totalAnggaran = Penyaluran::join('pengajuan', 'penyaluran.pengajuan_id', '=', 'pengajuan.id')
            ->join('jenis_bansos', 'pengajuan.bansos_id', '=', 'jenis_bansos.id')
            ->sum('jenis_bansos.anggaran_per_orang');

        $pengajuanPerBulan = Pengajuan::selectRaw('MONTH(tanggal_pengajuan) as bulan, COUNT(*) as total')
            ->whereYear('tanggal_pengajuan', date('Y'))
            ->groupBy('bulan')
            ->orderBy('bulan')
            ->get();

        $pengajuanPerStatus = Pengajuan::selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->get();

        return response()->json([
            'total_warga' => $totalWarga,
            'total_bansos' => $totalBansos,
            'total_pengajuan' => $totalPengajuan,
            'pengajuan_pending' => $pengajuanPending,
            'pengajuan_disetujui' => $pengajuanDisetujui,
            'pengajuan_ditolak' => $pengajuanDitolak,
            'total_penyaluran' => $totalPenyaluran,
            'total_anggaran' => $totalAnggaran,
            'pengajuan_per_bulan' => $pengajuanPerBulan,
            'pengajuan_per_status' => $pengajuanPerStatus,
        ]);
    }
}
