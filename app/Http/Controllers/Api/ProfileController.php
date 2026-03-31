<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    /**
     * Get authenticated user's profile.
     */
    public function show(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'data' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'nama_ktp' => $user->nama_ktp,
                'email' => $user->email,
                'role' => $user->role,
                'photo_url' => $user->photo_path
                    ? Storage::url($user->photo_path)
                    : null,
                'created_at' => $user->created_at,
            ],
        ]);
    }

    /**
     * Update profile name & email.
     */
    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users')->ignore($user->id),
            ],
        ]);

        // Only update nama and email, never nama_ktp
        $user->update($validated);

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'data' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'nama_ktp' => $user->nama_ktp,
                'email' => $user->email,
                'role' => $user->role,
                'photo_url' => $user->photo_path
                    ? Storage::url($user->photo_path)
                    : null,
            ],
        ]);
    }

    /**
     * Upload / replace profile photo.
     */
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
        ]);

        $user = $request->user();

        // Delete old photo if exists
        if ($user->photo_path && Storage::disk('public')->exists($user->photo_path)) {
            Storage::disk('public')->delete($user->photo_path);
        }

        $path = $request->file('photo')->store('profile', 'public');

        $user->update(['photo_path' => $path]);

        return response()->json([
            'message' => 'Foto profil berhasil diperbarui.',
            'data' => [
                'photo_url' => Storage::url($path),
            ],
        ]);
    }

    /**
     * Change password.
     */
    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Password saat ini tidak sesuai.'],
            ]);
        }

        $user->update([
            'password' => $request->password,
        ]);

        return response()->json([
            'message' => 'Password berhasil diubah.',
        ]);
    }
}
