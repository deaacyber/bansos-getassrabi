import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Bell, CheckCheck, Info, FileCheck, Truck } from 'lucide-react';

function Notifikasi() {
    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['notifications'],
        queryFn: () => api.get('/notifications').then(res => res.data),
    });

    const markReadMutation = useMutation({
        mutationFn: (id) => api.put(`/notifications/${id}/read`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['unread-count'] });
        },
    });

    const markAllReadMutation = useMutation({
        mutationFn: () => api.put('/notifications/read-all'),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['unread-count'] });
        },
    });

    const getIcon = (tipe) => {
        switch (tipe) {
            case 'pengajuan': return <FileCheck size={16} style={{ color: '#4f46e5' }} />;
            case 'verifikasi': return <Info size={16} style={{ color: '#0ea5e9' }} />;
            case 'penyaluran': return <Truck size={16} style={{ color: '#10b981' }} />;
            default: return <Bell size={16} style={{ color: '#f59e0b' }} />;
        }
    };

    const timeAgo = (date) => {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Baru saja';
        if (minutes < 60) return `${minutes} menit lalu`;
        if (hours < 24) return `${hours} jam lalu`;
        return `${days} hari lalu`;
    };

    if (isLoading) {
        return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner"></div></div>;
    }

    const unread = data?.data?.filter(n => !n.is_read).length || 0;

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Notifikasi</h1>
                    <p>{unread > 0 ? `${unread} notifikasi belum dibaca` : 'Semua notifikasi sudah dibaca'}</p>
                </div>
                {unread > 0 && (
                    <button className="btn btn-outline btn-sm" onClick={() => markAllReadMutation.mutate()}>
                        <CheckCheck size={16} /> Tandai Semua Dibaca
                    </button>
                )}
            </div>

            <div className="card">
                {data?.data?.length === 0 ? (
                    <div className="empty-state" style={{ padding: '4rem 2rem' }}>
                        <Bell size={64} />
                        <h3>Belum Ada Notifikasi</h3>
                        <p>Anda akan menerima notifikasi saat ada pembaruan pada pengajuan Anda.</p>
                    </div>
                ) : (
                    data?.data?.map((notif) => (
                        <div
                            key={notif.id}
                            className={`notification-item ${!notif.is_read ? 'unread' : ''}`}
                            onClick={() => !notif.is_read && markReadMutation.mutate(notif.id)}
                        >
                            {!notif.is_read && <div className="notification-dot" />}
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                    {getIcon(notif.tipe)}
                                    <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize', color: '#64748b' }}>{notif.tipe}</span>
                                </div>
                                <div className="notification-text">{notif.pesan}</div>
                                <div className="notification-time">{timeAgo(notif.created_at)}</div>
                            </div>
                        </div>
                    ))
                )}

                {data?.last_page > 1 && (
                    <div className="pagination">
                        <button className="pagination-btn" disabled>Prev</button>
                        <button className="pagination-btn active">1</button>
                        <button className="pagination-btn" disabled>Next</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Notifikasi;
