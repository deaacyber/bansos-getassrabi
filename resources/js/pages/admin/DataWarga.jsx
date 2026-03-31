import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';
import { Search, Users, Eye, X, MapPin, Banknote, Users2, Trash2, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

function DataWarga() {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [toast, setToast] = useState(null);

    const showToast = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast(null), 3500);
    };

    const { data, isLoading, isFetching, refetch } = useQuery({
        queryKey: ['admin-warga', search, page],
        queryFn: () => api.get('/admin/warga', { params: { search, page } }).then(res => res.data),
        staleTime: 30_000, // 30s debounce to avoid excessive refetching
    });

    const { data: detail } = useQuery({
        queryKey: ['warga-detail', selected?.id],
        queryFn: () => api.get(`/admin/warga/${selected.id}`).then(res => res.data),
        enabled: !!selected,
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => api.delete(`/admin/warga/${id}`),
        onMutate: async (id) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['admin-warga'] });

            // Snapshot previous data for rollback
            const previousData = queryClient.getQueryData(['admin-warga', search, page]);

            // Optimistic update — remove from list immediately
            queryClient.setQueryData(['admin-warga', search, page], (old) => {
                if (!old) return old;
                return {
                    ...old,
                    data: old.data.filter(item => item.id !== id),
                    total: (old.total || 0) - 1,
                };
            });

            return { previousData };
        },
        onError: (err, id, context) => {
            // Rollback on error
            if (context?.previousData) {
                queryClient.setQueryData(['admin-warga', search, page], context.previousData);
            }
            showToast('error', err.response?.data?.message || 'Gagal menghapus data warga.');
        },
        onSuccess: (res) => {
            showToast('success', res.data?.message || 'Data warga berhasil dihapus.');
        },
        onSettled: () => {
            // Always refetch to ensure consistency
            queryClient.invalidateQueries({ queryKey: ['admin-warga'] });
            setDeleteTarget(null);
        },
    });

    const handleDelete = () => {
        if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id);
        }
    };

    const formatCurrency = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v || 0);

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Data Warga</h1>
                <p>Lihat dan kelola data warga terdaftar</p>
            </div>

            {/* Toast notification */}
            {toast && (
                <div className={`alert alert-${toast.type}`} style={{ marginBottom: '1rem' }}>
                    {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    {toast.text}
                </div>
            )}

            <div className="card">
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div className="search-input" style={{ maxWidth: 320 }}>
                        <Search />
                        <input placeholder="Cari nama, NIK, atau alamat..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                    </div>
                    <button
                        className="btn btn-outline btn-sm"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
                    >
                        <RefreshCw size={14} className={isFetching ? 'spin' : ''} />
                        {isFetching ? 'Memuat...' : 'Refresh'}
                    </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Nama Lengkap</th>
                                <th>NIK</th>
                                <th>Alamat</th>
                                <th>Penghasilan</th>
                                <th>Tanggungan</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></td></tr>
                            ) : data?.data?.length === 0 ? (
                                <tr><td colSpan={6}><div className="empty-state"><Users size={48} /><h3>Belum ada data warga</h3><p style={{ color: '#94a3b8' }}>Data warga yang terdaftar akan muncul di sini.</p></div></td></tr>
                            ) : data?.data?.map((item) => (
                                <tr key={item.id}>
                                    <td style={{ fontWeight: 600 }}>{item.nama_lengkap}</td>
                                    <td style={{ fontSize: '0.8125rem', fontFamily: 'monospace' }}>{item.nik}</td>
                                    <td style={{ fontSize: '0.8125rem', color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.alamat || '-'}</td>
                                    <td style={{ fontWeight: 600 }}>{formatCurrency(item.penghasilan)}</td>
                                    <td><span className="badge badge-diproses">{item.jumlah_tanggungan} orang</span></td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="btn btn-outline btn-sm" onClick={() => setSelected(item)}>
                                                <Eye size={14} /> Detail
                                            </button>
                                            {/* Prevent admin from deleting their own linked warga */}
                                            {item.user_id !== user?.id && (
                                                <button
                                                    className="btn btn-sm"
                                                    style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none' }}
                                                    onClick={() => setDeleteTarget(item)}
                                                >
                                                    <Trash2 size={14} /> Hapus
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {data?.last_page > 1 && (
                    <div className="pagination">
                        <button className="pagination-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
                        {Array.from({ length: data.last_page }, (_, i) => (
                            <button key={i} className={`pagination-btn ${page === i + 1 ? 'active' : ''}`} onClick={() => setPage(i + 1)}>{i + 1}</button>
                        ))}
                        <button className="pagination-btn" disabled={page === data.last_page} onClick={() => setPage(p => p + 1)}>Next</button>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selected && (
                <div className="modal-overlay" onClick={() => setSelected(null)}>
                    <div className="modal-content" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Detail Warga</h3>
                            <button className="modal-close" onClick={() => setSelected(null)}><X size={16} /></button>
                        </div>
                        <div className="modal-body">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: 12 }}>
                                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.1rem' }}>
                                    {selected.nama_lengkap?.charAt(0)}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{selected.nama_lengkap}</div>
                                    <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>NIK: {selected.nik}</div>
                                </div>
                            </div>

                            <div className="detail-grid">
                                <div className="detail-label"><MapPin size={14} style={{ display: 'inline', marginRight: 4 }} />Alamat</div>
                                <div className="detail-value">{selected.alamat || '-'}</div>
                                <div className="detail-label"><Banknote size={14} style={{ display: 'inline', marginRight: 4 }} />Penghasilan</div>
                                <div className="detail-value">{formatCurrency(selected.penghasilan)}</div>
                                <div className="detail-label"><Users2 size={14} style={{ display: 'inline', marginRight: 4 }} />Tanggungan</div>
                                <div className="detail-value">{selected.jumlah_tanggungan} orang</div>
                            </div>

                            {detail?.data?.pengajuan?.length > 0 && (
                                <>
                                    <h4 style={{ fontWeight: 700, marginTop: '1.5rem', marginBottom: '0.75rem' }}>Riwayat Pengajuan</h4>
                                    {detail.data.pengajuan.map((p, i) => (
                                        <div key={i} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 8, marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{p.jenis_bansos?.nama_bansos}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(p.tanggal_pengajuan).toLocaleDateString('id-ID')}</div>
                                            </div>
                                            <span className={`badge badge-${p.status}`}>{p.status}</span>
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
                    <div className="modal-content" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 style={{ color: '#ef4444' }}>Konfirmasi Hapus</h3>
                            <button className="modal-close" onClick={() => setDeleteTarget(null)}><X size={16} /></button>
                        </div>
                        <div className="modal-body" style={{ textAlign: 'center' }}>
                            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #fef2f2, #fee2e2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                <Trash2 size={24} style={{ color: '#ef4444' }} />
                            </div>
                            <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.5rem' }}>
                                Hapus data warga <strong>{deleteTarget.nama_lengkap}</strong>?
                            </p>
                            <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '1.5rem' }}>
                                Tindakan ini akan menghapus semua data warga, akun pengguna, dan riwayat pengajuan secara permanen.
                                Tindakan ini <strong>tidak dapat dibatalkan</strong>.
                            </p>
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                                <button
                                    className="btn btn-outline"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleteMutation.isPending}
                                >
                                    Batal
                                </button>
                                <button
                                    className="btn"
                                    style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none' }}
                                    onClick={handleDelete}
                                    disabled={deleteMutation.isPending}
                                >
                                    {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Inline style for spin animation */}
            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                .spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
}

export default DataWarga;
