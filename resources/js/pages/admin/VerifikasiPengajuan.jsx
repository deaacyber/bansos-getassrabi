import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Search, ClipboardCheck, Eye, CheckCircle, XCircle, Clock, X, FileText, Image } from 'lucide-react';

function VerifikasiPengajuan() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const [verifyData, setVerifyData] = useState({ status: '', keterangan_admin: '' });

    const { data, isLoading } = useQuery({
        queryKey: ['pengajuan', search, statusFilter, page],
        queryFn: () => api.get('/pengajuan', { params: { search, status: statusFilter || undefined, page } }).then(res => res.data),
    });

    const verifyMutation = useMutation({
        mutationFn: ({ id, ...data }) => api.put(`/admin/pengajuan/${id}/verify`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pengajuan'] });
            setSelected(null);
        },
    });

    const handleVerify = (e) => {
        e.preventDefault();
        verifyMutation.mutate({ id: selected.id, ...verifyData });
    };

    const statusBadge = (status) => {
        const icons = { pending: Clock, diproses: Eye, disetujui: CheckCircle, ditolak: XCircle };
        const Icon = icons[status] || Clock;
        return <span className={`badge badge-${status}`}><Icon size={12} /> {status}</span>;
    };

    const isImage = (path) => /\.(jpg|jpeg|png|gif|webp)$/i.test(path);

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Verifikasi Pengajuan</h1>
                <p>Periksa dan verifikasi pengajuan bantuan sosial warga</p>
            </div>

            <div className="card">
                <div className="card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div className="search-input" style={{ maxWidth: 320 }}>
                        <Search />
                        <input placeholder="Cari warga..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                    </div>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                        {['', 'pending', 'diproses', 'disetujui', 'ditolak'].map(s => (
                            <button key={s} className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
                                {s || 'Semua'}
                            </button>
                        ))}
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Warga</th>
                                <th>Program Bansos</th>
                                <th>Tanggal</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></td></tr>
                            ) : data?.data?.length === 0 ? (
                                <tr><td colSpan={5}><div className="empty-state"><ClipboardCheck size={48} /><h3>Tidak ada pengajuan</h3></div></td></tr>
                            ) : data?.data?.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{item.warga?.nama_lengkap}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>NIK: {item.warga?.nik}</div>
                                    </td>
                                    <td>{item.jenis_bansos?.nama_bansos}</td>
                                    <td style={{ fontSize: '0.8125rem', color: '#64748b' }}>{new Date(item.tanggal_pengajuan).toLocaleDateString('id-ID')}</td>
                                    <td>{statusBadge(item.status)}</td>
                                    <td>
                                        <button className="btn btn-outline btn-sm" onClick={() => { setSelected(item); setVerifyData({ status: '', keterangan_admin: '' }); }}>
                                            <Eye size={14} /> Detail
                                        </button>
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
                            <h3>Detail Pengajuan</h3>
                            <button className="modal-close" onClick={() => setSelected(null)}><X size={16} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="detail-grid" style={{ marginBottom: '1.5rem' }}>
                                <div className="detail-label">Nama</div>
                                <div className="detail-value">{selected.warga?.nama_lengkap}</div>
                                <div className="detail-label">NIK</div>
                                <div className="detail-value">{selected.warga?.nik}</div>
                                <div className="detail-label">Program</div>
                                <div className="detail-value">{selected.jenis_bansos?.nama_bansos}</div>
                                <div className="detail-label">Tanggal</div>
                                <div className="detail-value">{new Date(selected.tanggal_pengajuan).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                                <div className="detail-label">Status</div>
                                <div className="detail-value">{statusBadge(selected.status)}</div>
                                {selected.keterangan_admin && (
                                    <>
                                        <div className="detail-label">Keterangan</div>
                                        <div className="detail-value">{selected.keterangan_admin}</div>
                                    </>
                                )}
                            </div>

                            {/* Submitted Kriteria Details */}
                            {selected.details && selected.details.length > 0 && (
                                <div style={{
                                    padding: '1rem', background: '#f8fafc', borderRadius: 10,
                                    border: '1px solid #e2e8f0', marginBottom: '1rem',
                                }}>
                                    <h4 style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.75rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                        <FileText size={14} /> Dokumen & Data Pengajuan
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {selected.details.map((detail) => (
                                            <div key={detail.id} style={{
                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                padding: '0.5rem 0.75rem', background: 'white', borderRadius: 8,
                                                border: '1px solid #f1f5f9', fontSize: '0.8125rem',
                                            }}>
                                                <span style={{ color: '#64748b', fontWeight: 500 }}>
                                                    {detail.kriteria?.name || 'Kriteria'}
                                                </span>
                                                <span style={{ fontWeight: 600, color: '#1e293b' }}>
                                                    {detail.file_path ? (
                                                        <a
                                                            href={`/storage/${detail.file_path}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#4f46e5', textDecoration: 'none' }}
                                                        >
                                                            {isImage(detail.file_path) ? <><Image size={14} /> Lihat Gambar</> : <><FileText size={14} /> Lihat File</>}
                                                        </a>
                                                    ) : (
                                                        detail.value || '-'
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(selected.status === 'pending' || selected.status === 'diproses') && (
                                <form onSubmit={handleVerify}>
                                    <hr style={{ margin: '1rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
                                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '1rem' }}>Verifikasi Pengajuan</h4>
                                    <div className="form-group">
                                        <label className="form-label">Ubah Status</label>
                                        <select className="form-select" value={verifyData.status} onChange={(e) => setVerifyData({...verifyData, status: e.target.value})} required>
                                            <option value="">Pilih status...</option>
                                            <option value="diproses">Diproses</option>
                                            <option value="disetujui">Disetujui</option>
                                            <option value="ditolak">Ditolak</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Keterangan (Opsional)</label>
                                        <textarea className="form-textarea" value={verifyData.keterangan_admin} onChange={(e) => setVerifyData({...verifyData, keterangan_admin: e.target.value})} placeholder="Tambahkan keterangan..." />
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                        <button type="button" className="btn btn-outline" onClick={() => setSelected(null)}>Batal</button>
                                        <button type="submit" className="btn btn-primary" disabled={verifyMutation.isPending}>
                                            {verifyMutation.isPending ? 'Memproses...' : 'Simpan Verifikasi'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VerifikasiPengajuan;
