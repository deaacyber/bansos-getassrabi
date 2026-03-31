import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { Users, Package, ClipboardCheck, Truck, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';

function Dashboard() {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-dashboard'],
        queryFn: () => api.get('/admin/dashboard').then(res => res.data),
    });

    if (isLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const stats = [
        { label: 'Total Warga', value: data?.total_warga || 0, icon: Users, variant: 'primary' },
        { label: 'Program Bansos', value: data?.total_bansos || 0, icon: Package, variant: 'accent' },
        { label: 'Total Pengajuan', value: data?.total_pengajuan || 0, icon: ClipboardCheck, variant: 'warning' },
        { label: 'Menunggu Verifikasi', value: data?.pengajuan_pending || 0, icon: Clock, variant: 'danger' },
        { label: 'Pengajuan Disetujui', value: data?.pengajuan_disetujui || 0, icon: CheckCircle, variant: 'success' },
        { label: 'Total Penyaluran', value: data?.total_penyaluran || 0, icon: Truck, variant: 'primary' },
    ];

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
        }).format(value || 0);
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Ringkasan data dan statistik sistem bantuan sosial</p>
            </div>

            {/* Stats Grid */}
            <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
                {stats.map((stat, i) => (
                    <div key={i} className={`stats-card ${stat.variant}`} style={{ animationDelay: `${i * 0.1}s` }}>
                        <div className="stats-card-icon">
                            <stat.icon size={24} />
                        </div>
                        <div className="stats-card-value">{stat.value}</div>
                        <div className="stats-card-label">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Budget Card */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="card-body" style={{
                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                    borderRadius: '12px',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '2rem',
                }}>
                    <div>
                        <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '0.5rem' }}>Total Anggaran Tersalurkan</p>
                        <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>{formatCurrency(data?.total_anggaran)}</h2>
                    </div>
                    <TrendingUp size={48} style={{ opacity: 0.3 }} />
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid-2">
                {/* Status Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h2>Distribusi Status Pengajuan</h2>
                    </div>
                    <div className="card-body">
                        {data?.pengajuan_per_status?.map((item, i) => {
                            const total = data?.total_pengajuan || 1;
                            const percent = Math.round((item.total / total) * 100);
                            const colors = {
                                pending: '#f59e0b',
                                diproses: '#0ea5e9',
                                disetujui: '#10b981',
                                ditolak: '#ef4444',
                            };
                            return (
                                <div key={i} style={{ marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem', fontSize: '0.8125rem' }}>
                                        <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{item.status}</span>
                                        <span style={{ color: 'var(--text-secondary)' }}>{item.total} ({percent}%)</span>
                                    </div>
                                    <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                                        <div style={{
                                            height: '100%',
                                            width: `${percent}%`,
                                            background: colors[item.status] || '#94a3b8',
                                            borderRadius: 4,
                                            transition: 'width 1s ease',
                                        }} />
                                    </div>
                                </div>
                            );
                        })}
                        {(!data?.pengajuan_per_status || data.pengajuan_per_status.length === 0) && (
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>Belum ada data</p>
                        )}
                    </div>
                </div>

                {/* Monthly Trend */}
                <div className="card">
                    <div className="card-header">
                        <h2>Pengajuan per Bulan ({new Date().getFullYear()})</h2>
                    </div>
                    <div className="card-body">
                        {data?.pengajuan_per_bulan?.map((item, i) => {
                            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                            const maxVal = Math.max(...(data.pengajuan_per_bulan.map(p => p.total)), 1);
                            const percent = Math.round((item.total / maxVal) * 100);
                            return (
                                <div key={i} style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 600, width: 32, color: 'var(--text-secondary)' }}>{months[item.bulan - 1]}</span>
                                    <div style={{ flex: 1, height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                                        <div style={{
                                            height: '100%',
                                            width: `${percent}%`,
                                            background: 'linear-gradient(90deg, #4f46e5, #818cf8)',
                                            borderRadius: 4,
                                            transition: 'width 1s ease',
                                        }} />
                                    </div>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, width: 24, textAlign: 'right' }}>{item.total}</span>
                                </div>
                            );
                        })}
                        {(!data?.pengajuan_per_bulan || data.pengajuan_per_bulan.length === 0) && (
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>Belum ada data</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
