<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Warga;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class WargaController extends Controller
{
    public function index(Request $request)
    {
        $query = Warga::with('user');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhere('alamat', 'like', "%{$search}%");
            });
        }

        $warga = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($warga);
    }

    public function show(Warga $warga)
    {
        return response()->json([
            'data' => $warga->load(['user', 'pengajuan.jenisBansos']),
        ]);
    }

    public function profile(Request $request)
    {
        $warga = $request->user()->warga;

        if (!$warga) {
            return response()->json([
                'message' => 'Profil warga belum lengkap.',
                'data' => null,
            ]);
        }

        return response()->json([
            'data' => $warga->load('pengajuan.jenisBansos'),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $request->validate([
            'nama_lengkap' => 'required|string|max:255',
            'alamat' => 'nullable|string',
            'penghasilan' => 'nullable|numeric|min:0',
            'jumlah_tanggungan' => 'nullable|integer|min:0',
            'foto_ktp' => 'nullable|image|max:2048',
            'foto_rumah' => 'nullable|image|max:2048',
        ]);

        $warga = $request->user()->warga;

        if (!$warga) {
            return response()->json(['message' => 'Data warga tidak ditemukan.'], 404);
        }

        $data = $request->only(['nama_lengkap', 'alamat', 'penghasilan', 'jumlah_tanggungan']);

        if ($request->hasFile('foto_ktp')) {
            if ($warga->foto_ktp) {
                Storage::disk('public')->delete($warga->foto_ktp);
            }
            $data['foto_ktp'] = $request->file('foto_ktp')->store('ktp', 'public');
        }

        if ($request->hasFile('foto_rumah')) {
            if ($warga->foto_rumah) {
                Storage::disk('public')->delete($warga->foto_rumah);
            }
            $data['foto_rumah'] = $request->file('foto_rumah')->store('rumah', 'public');
        }

        $warga->update($data);

        return response()->json([
            'message' => 'Profil berhasil diperbarui!',
            'data' => $warga,
        ]);
    }

    /**
     * Delete warga and associated user account (admin only).
     */
    public function destroy(Request $request, Warga $warga)
    {
        $user = $warga->user;

        // Prevent admin from deleting themselves
        if ($user && $user->id === $request->user()->id) {
            return response()->json([
                'message' => 'Anda tidak dapat menghapus akun sendiri.',
            ], 403);
        }

        // Clean up uploaded files
        if ($warga->foto_ktp && Storage::disk('public')->exists($warga->foto_ktp)) {
            Storage::disk('public')->delete($warga->foto_ktp);
        }
        if ($warga->foto_rumah && Storage::disk('public')->exists($warga->foto_rumah)) {
            Storage::disk('public')->delete($warga->foto_rumah);
        }

        // Clean up user's profile photo
        if ($user && $user->photo_path && Storage::disk('public')->exists($user->photo_path)) {
            Storage::disk('public')->delete($user->photo_path);
        }

        // Delete related pengajuan records
        $warga->pengajuan()->delete();

        // Delete warga record
        $warga->delete();

        // Delete associated user account
        if ($user) {
            $user->tokens()->delete(); // Revoke all tokens
            $user->delete();
        }

        return response()->json([
            'message' => 'Data warga berhasil dihapus.',
        ]);
    }
}
