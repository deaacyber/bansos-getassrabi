import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { FileText, ClipboardList, User, Bell, ArrowRight, CheckCircle, Clock, XCircle } from 'lucide-react';

function Dashboard() {
    const { user } = useAuth();

    const { data: profile } = useQuery({
        queryKey: ['warga-profile'],
        queryFn: () => api.get('/warga/profile').then(res => res.data),
    });

    const { data: pengajuan } = useQuery({
        queryKey: ['warga-pengajuan'],
        queryFn: () => api.get('/pengajuan').then(res => res.data),
    });

    const { data: unread } = useQuery({
        queryKey: ['unread-count'],
        queryFn: () => api.get('/notifications/unread-count').then(res => res.data),
    });

    const pengajuanList = pengajuan?.data || [];
    const pending = pengajuanList.filter(p => p.status === 'pending').length;
    const disetujui = pengajuanList.filter(p => p.status === 'disetujui').length;
    const ditolak = pengajuanList.filter(p => p.status === 'ditolak').length;

    const quickActions = [
        { to: '/warga/pengajuan', icon: FileText, label: 'Ajukan Bansos', desc: 'Kirim pengajuan baru', color: '#4f46e5' },
        { to: '/warga/status', icon: ClipboardList, label: 'Status Pengajuan', desc: 'Cek progres', color: '#0ea5e9' },
        { to: '/warga/profile', icon: User, label: 'Profil Saya', desc: 'Kelola data diri', color: '#8b5cf6' },
        { to: '/warga/notifikasi', icon: Bell, label: 'Notifikasi', desc: `${unread?.count || 0} belum dibaca`, color: '#f59e0b' },
    ];

    return (
        <div className="animate-fade-in">
            {/* Welcome Card */}
            <div className="card" style={{ marginBottom: '1.5rem', overflow: 'hidden' }}>
                <div style={{
                    background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)',
                    padding: '2rem',
                    color: 'white',
                }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                        Selamat Datang, {user?.nama || user?.nama_ktp}! 👋
                    </h1>
                    <p style={{ opacity: 0.9, fontSize: '0.9375rem' }}>
                        {profile?.data ? 'Pantau status pengajuan bantuan sosial Anda di sini.' : 'Lengkapi profil Anda untuk mulai mengajukan bantuan.'}
                    </p>
                    {!profile?.data && (
                        <Link to="/warga/profile" className="btn" style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.2)', color: 'white', backdropFilter: 'blur(10px)' }}>
                            Lengkapi Profil <ArrowRight size={16} />
                        </Link>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
                <div className="stats-card primary">
                    <div className="stats-card-icon"><ClipboardList size={24} /></div>
                    <div className="stats-card-value">{pengajuanList.length}</div>
                    <div className="stats-card-label">Total Pengajuan</div>
                </div>
                <div className="stats-card warning">
                    <div className="stats-card-icon"><Clock size={24} /></div>
                    <div className="stats-card-value">{pending}</div>
                    <div className="stats-card-label">Menunggu</div>
                </div>
                <div className="stats-card success">
                    <div className="stats-card-icon"><CheckCircle size={24} /></div>
                    <div className="stats-card-value">{disetujui}</div>
                    <div className="stats-card-label">Disetujui</div>
                </div>
                <div className="stats-card danger">
                    <div className="stats-card-icon"><XCircle size={24} /></div>
                    <div className="stats-card-value">{ditolak}</div>
                    <div className="stats-card-label">Ditolak</div>
                </div>
            </div>

            {/* Quick Actions */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Menu Cepat</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {quickActions.map((action, i) => (
                    <Link key={i} to={action.to} style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ padding: '1.25rem', cursor: 'pointer', transition: 'all 0.2s ease' }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${action.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                                <action.icon size={20} style={{ color: action.color }} />
                            </div>
                            <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{action.label}</div>
                            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{action.desc}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;
