<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BansosController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\KriteriaController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PengajuanController;
use App\Http\Controllers\Api\PenyaluranController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\WargaController;

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Profile (accessible by both admin & warga)
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::post('/profile/photo', [ProfileController::class, 'uploadPhoto']);
    Route::put('/profile/password', [ProfileController::class, 'changePassword']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::put('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    // Bansos (public list for warga, CRUD for admin)
    Route::get('/bansos', [BansosController::class, 'index']);
    Route::get('/bansos/{banso}', [BansosController::class, 'show']);

    // Kriteria (readable by both, CRUD by admin)
    Route::get('/kriteria', [KriteriaController::class, 'index']);

    // Warga own profile
    Route::get('/warga/profile', [WargaController::class, 'profile']);
    Route::post('/warga/profile', [WargaController::class, 'updateProfile']);

    // Pengajuan (accessible by both roles, scoped in controller)
    Route::get('/pengajuan', [PengajuanController::class, 'index']);
    Route::get('/pengajuan/user', [PengajuanController::class, 'userPengajuan']);
    Route::get('/pengajuan/{pengajuan}', [PengajuanController::class, 'show']);

    // Warga-only routes
    Route::middleware('role:warga')->group(function () {
        Route::post('/pengajuan', [PengajuanController::class, 'store']);
    });

    // Admin-only routes
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/dashboard', [DashboardController::class, 'index']);

        // Bansos CRUD
        Route::post('/bansos', [BansosController::class, 'store']);
        Route::put('/bansos/{banso}', [BansosController::class, 'update']);
        Route::delete('/bansos/{banso}', [BansosController::class, 'destroy']);

        // Kriteria CRUD
        Route::post('/kriteria', [KriteriaController::class, 'store']);
        Route::put('/kriteria/{kriteria}', [KriteriaController::class, 'update']);
        Route::delete('/kriteria/{kriteria}', [KriteriaController::class, 'destroy']);

        // Warga management
        Route::get('/admin/warga', [WargaController::class, 'index']);
        Route::get('/admin/warga/{warga}', [WargaController::class, 'show']);
        Route::delete('/admin/warga/{warga}', [WargaController::class, 'destroy']);

        // Verifikasi
        Route::put('/admin/pengajuan/{pengajuan}/verify', [PengajuanController::class, 'verify']);

        // Penyaluran
        Route::get('/admin/penyaluran', [PenyaluranController::class, 'index']);
        Route::post('/admin/penyaluran', [PenyaluranController::class, 'store']);
        Route::get('/admin/penyaluran/{penyaluran}', [PenyaluranController::class, 'show']);
    });
});
