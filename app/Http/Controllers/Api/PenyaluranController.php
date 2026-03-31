<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Pengajuan;
use App\Models\Penyaluran;
use Illuminate\Http\Request;

class PenyaluranController extends Controller
{
    public function index(Request $request)
    {
        $query = Penyaluran::with(['pengajuan.warga.user', 'pengajuan.jenisBansos']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('pengajuan.warga', function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%");
            });
        }

        $penyaluran = $query->orderBy('tanggal_salur', 'desc')->paginate(10);

        return response()->json($penyaluran);
    }

    public function store(Request $request)
    {
        $request->validate([
            'pengajuan_id' => 'required|exists:pengajuan,id',
            'tanggal_salur' => 'required|date',
            'metode' => 'required|in:transfer,tunai',
            'bukti_foto' => 'nullable|image|max:2048',
            'keterangan' => 'nullable|string',
        ]);

        $pengajuan = Pengajuan::findOrFail($request->pengajuan_id);

        if ($pengajuan->status !== 'disetujui') {
            return response()->json([
                'message' => 'Hanya pengajuan yang telah disetujui yang dapat disalurkan.',
            ], 422);
        }

        if ($pengajuan->penyaluran) {
            return response()->json([
                'message' => 'Pengajuan ini sudah disalurkan sebelumnya.',
            ], 422);
        }

        $data = $request->only(['pengajuan_id', 'tanggal_salur', 'metode', 'keterangan']);

        if ($request->hasFile('bukti_foto')) {
            $data['bukti_foto'] = $request->file('bukti_foto')->store('bukti_penyaluran', 'public');
        }

        $penyaluran = Penyaluran::create($data);

        // Notify warga
        Notification::create([
            'user_id' => $pengajuan->warga->user_id,
            'pesan' => "Bantuan {$pengajuan->jenisBansos->nama_bansos} telah disalurkan melalui {$request->metode}.",
            'tipe' => 'penyaluran',
        ]);

        return response()->json([
            'message' => 'Penyaluran berhasil dicatat!',
            'data' => $penyaluran->load(['pengajuan.warga', 'pengajuan.jenisBansos']),
        ], 201);
    }

    public function show(Penyaluran $penyaluran)
    {
        return response()->json([
            'data' => $penyaluran->load(['pengajuan.warga.user', 'pengajuan.jenisBansos']),
        ]);
    }
}
