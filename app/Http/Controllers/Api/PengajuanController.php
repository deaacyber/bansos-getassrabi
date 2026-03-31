<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kriteria;
use App\Models\Notification;
use App\Models\Pengajuan;
use App\Models\PengajuanDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PengajuanController extends Controller
{
    public function index(Request $request)
    {
        $query = Pengajuan::with(['warga.user', 'jenisBansos', 'penyaluran', 'details.kriteria']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('warga', function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%")
                  ->orWhere('nik', 'like', "%{$search}%");
            });
        }

        // If warga, only show their own
        if ($request->user()->isWarga()) {
            $warga = $request->user()->warga;
            if ($warga) {
                $query->where('warga_id', $warga->id);
            } else {
                return response()->json(['data' => []]);
            }
        }

        $pengajuan = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($pengajuan);
    }

    public function store(Request $request)
    {
        $request->validate([
            'bansos_id' => 'required|exists:jenis_bansos,id',
        ]);

        $warga = $request->user()->warga;

        if (!$warga) {
            return response()->json([
                'message' => 'Silakan lengkapi profil terlebih dahulu.',
            ], 422);
        }

        // Check if already applied for the same bansos
        $existing = Pengajuan::where('warga_id', $warga->id)
            ->where('bansos_id', $request->bansos_id)
            ->whereIn('status', ['pending', 'diproses'])
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Anda sudah mengajukan bantuan ini dan sedang dalam proses.',
            ], 422);
        }

        // Validate kriteria fields dynamically
        $kriteriaList = Kriteria::all();
        $errors = [];

        foreach ($kriteriaList as $kriteria) {
            $fieldKey = 'kriteria_' . $kriteria->id;

            if ($kriteria->is_required) {
                if ($kriteria->type === 'file') {
                    if (!$request->hasFile($fieldKey)) {
                        $errors[$fieldKey] = "{$kriteria->name} wajib diupload.";
                    }
                } else {
                    if (!$request->filled($fieldKey)) {
                        $errors[$fieldKey] = "{$kriteria->name} wajib diisi.";
                    }
                }
            }

            // Validate file type if file is present
            if ($kriteria->type === 'file' && $request->hasFile($fieldKey)) {
                $file = $request->file($fieldKey);
                $allowed = ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'];
                if (!in_array(strtolower($file->getClientOriginalExtension()), $allowed)) {
                    $errors[$fieldKey] = "{$kriteria->name}: format file tidak didukung. Gunakan: " . implode(', ', $allowed);
                }
                if ($file->getSize() > 5 * 1024 * 1024) {
                    $errors[$fieldKey] = "{$kriteria->name}: ukuran file maksimal 5MB.";
                }
            }

            // Validate number type
            if ($kriteria->type === 'number' && $request->filled($fieldKey)) {
                if (!is_numeric($request->input($fieldKey))) {
                    $errors[$fieldKey] = "{$kriteria->name} harus berupa angka.";
                }
            }
        }

        if (!empty($errors)) {
            return response()->json([
                'message' => 'Validasi gagal.',
                'errors' => $errors,
            ], 422);
        }

        // Create pengajuan with details in a transaction
        $pengajuan = DB::transaction(function () use ($request, $warga, $kriteriaList) {
            $pengajuan = Pengajuan::create([
                'warga_id' => $warga->id,
                'bansos_id' => $request->bansos_id,
                'tanggal_pengajuan' => now()->toDateString(),
                'status' => 'pending',
            ]);

            foreach ($kriteriaList as $kriteria) {
                $fieldKey = 'kriteria_' . $kriteria->id;
                $detail = [
                    'pengajuan_id' => $pengajuan->id,
                    'kriteria_id' => $kriteria->id,
                    'value' => null,
                    'file_path' => null,
                ];

                if ($kriteria->type === 'file' && $request->hasFile($fieldKey)) {
                    $detail['file_path'] = $request->file($fieldKey)->store('pengajuan_docs', 'public');
                } elseif ($request->filled($fieldKey)) {
                    $detail['value'] = $request->input($fieldKey);
                } else {
                    // Skip if no value and not required
                    if (!$kriteria->is_required) {
                        continue;
                    }
                }

                PengajuanDetail::create($detail);
            }

            return $pengajuan;
        });

        // Create notification
        Notification::create([
            'user_id' => $request->user()->id,
            'pesan' => 'Pengajuan bansos Anda telah berhasil dikirim dan menunggu verifikasi.',
            'tipe' => 'pengajuan',
        ]);

        return response()->json([
            'message' => 'Pengajuan berhasil dikirim!',
            'data' => $pengajuan->load(['jenisBansos', 'details.kriteria']),
        ], 201);
    }

    public function show(Pengajuan $pengajuan)
    {
        return response()->json([
            'data' => $pengajuan->load(['warga.user', 'jenisBansos', 'penyaluran', 'details.kriteria']),
        ]);
    }

    public function userPengajuan(Request $request)
    {
        $warga = $request->user()->warga;

        if (!$warga) {
            return response()->json(['data' => []]);
        }

        $pengajuan = Pengajuan::with(['jenisBansos', 'penyaluran', 'details.kriteria'])
            ->where('warga_id', $warga->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['data' => $pengajuan]);
    }

    public function verify(Request $request, Pengajuan $pengajuan)
    {
        $request->validate([
            'status' => 'required|in:diproses,disetujui,ditolak',
            'keterangan_admin' => 'nullable|string',
        ]);

        $pengajuan->update([
            'status' => $request->status,
            'keterangan_admin' => $request->keterangan_admin,
        ]);

        // Notify the warga
        $statusText = match ($request->status) {
            'diproses' => 'sedang diproses',
            'disetujui' => 'telah disetujui',
            'ditolak' => 'ditolak',
        };

        Notification::create([
            'user_id' => $pengajuan->warga->user_id,
            'pesan' => "Pengajuan bansos {$pengajuan->jenisBansos->nama_bansos} Anda {$statusText}." .
                ($request->keterangan_admin ? " Keterangan: {$request->keterangan_admin}" : ''),
            'tipe' => 'verifikasi',
        ]);

        return response()->json([
            'message' => 'Status pengajuan berhasil diperbarui!',
            'data' => $pengajuan->load(['warga.user', 'jenisBansos', 'details.kriteria']),
        ]);
    }
}
