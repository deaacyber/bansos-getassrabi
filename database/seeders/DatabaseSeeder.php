<?php

namespace Database\Seeders;

use App\Models\JenisBansos;
use App\Models\Notification;
use App\Models\Pengajuan;
use App\Models\User;
use App\Models\Warga;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create Admin
        $admin = User::create([
            'name' => 'Administrator',
            'email' => 'admin@sibansos.com',
            'password' => 'password',
            'role' => 'admin',
        ]);

        // Create sample warga users
        $wargaUsers = [];
        $wargaData = [
            ['name' => 'Budi Santoso', 'email' => 'budi@gmail.com', 'nik' => '3201012345670001', 'alamat' => 'Jl. Merdeka No. 1, RT 01/RW 01, Kel. Sukamaju', 'penghasilan' => 1500000, 'tanggungan' => 3],
            ['name' => 'Siti Rahayu', 'email' => 'siti@gmail.com', 'nik' => '3201012345670002', 'alamat' => 'Jl. Pahlawan No. 15, RT 02/RW 03, Kel. Cilandak', 'penghasilan' => 2000000, 'tanggungan' => 2],
            ['name' => 'Ahmad Hidayat', 'email' => 'ahmad@gmail.com', 'nik' => '3201012345670003', 'alamat' => 'Jl. Anggrek No. 8, RT 05/RW 02, Kel. Cempaka', 'penghasilan' => 1000000, 'tanggungan' => 5],
            ['name' => 'Dewi Lestari', 'email' => 'dewi@gmail.com', 'nik' => '3201012345670004', 'alamat' => 'Jl. Kenanga No. 22, RT 03/RW 04, Kel. Mawar', 'penghasilan' => 1800000, 'tanggungan' => 4],
            ['name' => 'Rizky Pratama', 'email' => 'rizky@gmail.com', 'nik' => '3201012345670005', 'alamat' => 'Jl. Melati No. 5, RT 04/RW 01, Kel. Harmoni', 'penghasilan' => 900000, 'tanggungan' => 6],
        ];

        foreach ($wargaData as $data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => 'password',
                'role' => 'warga',
            ]);

            $warga = Warga::create([
                'user_id' => $user->id,
                'nik' => $data['nik'],
                'nama_lengkap' => $data['name'],
                'alamat' => $data['alamat'],
                'penghasilan' => $data['penghasilan'],
                'jumlah_tanggungan' => $data['tanggungan'],
            ]);

            $wargaUsers[] = ['user' => $user, 'warga' => $warga];
        }

        // Create Jenis Bansos
        $bansosData = [
            [
                'nama_bansos' => 'Program Keluarga Harapan (PKH)',
                'deskripsi' => 'Program perlindungan sosial melalui pemberian uang tunai dan non tunai kepada Keluarga Miskin (KM).',
                'kuota' => 100,
                'anggaran_per_orang' => 3000000,
            ],
            [
                'nama_bansos' => 'Bantuan Langsung Tunai (BLT)',
                'deskripsi' => 'Bantuan langsung berupa uang tunai untuk membantu masyarakat kurang mampu.',
                'kuota' => 200,
                'anggaran_per_orang' => 600000,
            ],
            [
                'nama_bansos' => 'Bantuan Sembako',
                'deskripsi' => 'Bantuan pangan berupa beras, telur, dan sembako lainnya untuk keluarga kurang mampu.',
                'kuota' => 150,
                'anggaran_per_orang' => 200000,
            ],
            [
                'nama_bansos' => 'Bantuan Pendidikan',
                'deskripsi' => 'Bantuan biaya pendidikan untuk anak-anak dari keluarga kurang mampu.',
                'kuota' => 50,
                'anggaran_per_orang' => 1500000,
            ],
        ];

        $bansosModels = [];
        foreach ($bansosData as $data) {
            $bansosModels[] = JenisBansos::create($data);
        }

        // Create sample pengajuan
        $statuses = ['pending', 'diproses', 'disetujui', 'ditolak'];

        foreach ($wargaUsers as $index => $wu) {
            $status = $statuses[$index % count($statuses)];
            $pengajuan = Pengajuan::create([
                'warga_id' => $wu['warga']->id,
                'bansos_id' => $bansosModels[$index % count($bansosModels)]->id,
                'tanggal_pengajuan' => now()->subDays(rand(1, 30))->toDateString(),
                'status' => $status,
                'keterangan_admin' => $status === 'ditolak' ? 'Penghasilan melebihi batas maksimal.' : null,
            ]);

            // Create notification
            Notification::create([
                'user_id' => $wu['user']->id,
                'pesan' => 'Pengajuan bansos Anda telah berhasil dikirim.',
                'tipe' => 'pengajuan',
            ]);

            if ($status !== 'pending') {
                Notification::create([
                    'user_id' => $wu['user']->id,
                    'pesan' => "Status pengajuan Anda telah diperbarui menjadi: {$status}.",
                    'tipe' => 'verifikasi',
                ]);
            }
        }

        // Welcome notification for admin
        Notification::create([
            'user_id' => $admin->id,
            'pesan' => 'Selamat datang di SIBANSOS! Anda terdaftar sebagai Administrator.',
            'tipe' => 'info',
        ]);
    }
}
