<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('name', 'nama');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('nama_ktp')->nullable()->after('nama');
        });

        // Populate nama_ktp from warga.nama_lengkap for existing users
        DB::statement('
            UPDATE users
            SET nama_ktp = (
                SELECT warga.nama_lengkap
                FROM warga
                WHERE warga.user_id = users.id
                LIMIT 1
            )
            WHERE EXISTS (
                SELECT 1 FROM warga WHERE warga.user_id = users.id
            )
        ');
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('nama_ktp');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('nama', 'name');
        });
    }
};
