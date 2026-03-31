<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JenisBansos;
use Illuminate\Http\Request;

class BansosController extends Controller
{
    public function index(Request $request)
    {
        $query = JenisBansos::query();

        if ($request->has('active_only')) {
            $query->where('is_active', true);
        }

        if ($request->has('search')) {
            $query->where('nama_bansos', 'like', '%' . $request->search . '%');
        }

        $bansos = $query->withCount('pengajuan')->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($bansos);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_bansos' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'kuota' => 'required|integer|min:0',
            'anggaran_per_orang' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ]);

        $bansos = JenisBansos::create($request->all());

        return response()->json([
            'message' => 'Jenis bansos berhasil ditambahkan!',
            'data' => $bansos,
        ], 201);
    }

    public function show(JenisBansos $banso)
    {
        return response()->json([
            'data' => $banso->loadCount('pengajuan'),
        ]);
    }

    public function update(Request $request, JenisBansos $banso)
    {
        $request->validate([
            'nama_bansos' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'kuota' => 'required|integer|min:0',
            'anggaran_per_orang' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ]);

        $banso->update($request->all());

        return response()->json([
            'message' => 'Jenis bansos berhasil diperbarui!',
            'data' => $banso,
        ]);
    }

    public function destroy(JenisBansos $banso)
    {
        $banso->delete();

        return response()->json([
            'message' => 'Jenis bansos berhasil dihapus!',
        ]);
    }
}
