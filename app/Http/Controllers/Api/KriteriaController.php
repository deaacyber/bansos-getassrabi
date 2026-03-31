<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kriteria;
use Illuminate\Http\Request;

class KriteriaController extends Controller
{
    public function index(Request $request)
    {
        $query = Kriteria::query();

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $kriteria = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json($kriteria);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:text,number,file',
            'is_required' => 'boolean',
        ]);

        $kriteria = Kriteria::create($request->only(['name', 'type', 'is_required']));

        return response()->json([
            'message' => 'Kriteria berhasil ditambahkan!',
            'data' => $kriteria,
        ], 201);
    }

    public function update(Request $request, Kriteria $kriteria)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:text,number,file',
            'is_required' => 'boolean',
        ]);

        $kriteria->update($request->only(['name', 'type', 'is_required']));

        return response()->json([
            'message' => 'Kriteria berhasil diperbarui!',
            'data' => $kriteria,
        ]);
    }

    public function destroy(Kriteria $kriteria)
    {
        $kriteria->delete();

        return response()->json([
            'message' => 'Kriteria berhasil dihapus!',
        ]);
    }
}
