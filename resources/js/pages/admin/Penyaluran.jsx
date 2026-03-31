import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Search, Truck, Plus, X } from 'lucide-react';

function Penyaluran() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ pengajuan_id: '', tanggal_salur: '', metode: 'transfer', keterangan: '' });

    const { data, isLoading } = useQuery({
        queryKey: ['penyaluran', search, page],
        queryFn: () => api.get('/admin/penyaluran', { params: { search, page } }).then(res => res.data),
    });

    const { data: approvedPengajuan } = useQuery({
        queryKey: ['approved-pengajuan'],
        queryFn: () => api.get('/pengajuan', { params: { status: 'disetujui' } }).then(res => res.data),
        enabled: showModal,
    });

    const saveMutation = useMutation({
        mutationFn: (formData) => api.post('/admin/penyaluran', formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['penyaluran'] });
            queryClient.invalidateQueries({ queryKey: ['approved-pengajuan'] });
            setShowModal(false);
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(form);
    };

    const formatCurrency = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v);

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Penyaluran Bansos</h1>
                    <p>Catat dan kelola penyaluran bantuan sosial</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setForm({ pengajuan_id: '', tanggal_salur: new Date().toISOString().split('T')[0], metode: 'transfer', keterangan: '' }); setShowModal(true); }}>
                    <Plus size={18} /> Catat Penyaluran
                </button>
            </div>

            <div className="card">
                <div className="card-header">
                    <div className="search-input" style={{ maxWidth: 320 }}>
                        <Search />
                        <input placeholder="Cari penerima..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Penerima</th>
                                <th>Program Bansos</th>
                                <th>Anggaran</th>
                                <th>Metode</th>
                                <th>Tanggal Salur</th>
                                <th>Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></td></tr>
                            ) : data?.data?.length === 0 ? (
                                <tr><td colSpan={6}><div className="empty-state"><Truck size={48} /><h3>Belum ada penyaluran</h3></div></td></tr>
                            ) : data?.data?.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{item.pengajuan?.warga?.nama_lengkap}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{item.pengajuan?.warga?.nik}</div>
                                    </td>
                                    <td>{item.pengajuan?.jenis_bansos?.nama_bansos}</td>
                                    <td style={{ fontWeight: 600 }}>{formatCurrency(item.pengajuan?.jenis_bansos?.anggaran_per_orang)}</td>
                                    <td><span className={`badge ${item.metode === 'transfer' ? 'badge-diproses' : 'badge-active'}`}>{item.metode}</span></td>
                                    <td style={{ fontSize: '0.8125rem' }}>{new Date(item.tanggal_salur).toLocaleDateString('id-ID')}</td>
                                    <td style={{ fontSize: '0.8125rem', color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.keterangan || '-'}</td>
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

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Catat Penyaluran Baru</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Pengajuan yang Disetujui</label>
                                    <select className="form-select" value={form.pengajuan_id} onChange={(e) => setForm({...form, pengajuan_id: e.target.value})} required>
                                        <option value="">Pilih pengajuan...</option>
                                        {approvedPengajuan?.data?.filter(p => !p.penyaluran).map(p => (
                                            <option key={p.id} value={p.id}>{p.warga?.nama_lengkap} - {p.jenis_bansos?.nama_bansos}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Tanggal Salur</label>
                                        <input type="date" className="form-input" value={form.tanggal_salur} onChange={(e) => setForm({...form, tanggal_salur: e.target.value})} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Metode</label>
                                        <select className="form-select" value={form.metode} onChange={(e) => setForm({...form, metode: e.target.value})}>
                                            <option value="transfer">Transfer</option>
                                            <option value="tunai">Tunai</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Keterangan</label>
                                    <textarea className="form-textarea" value={form.keterangan} onChange={(e) => setForm({...form, keterangan: e.target.value})} placeholder="Keterangan tambahan..." />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Batal</button>
                                <button type="submit" className="btn btn-success" disabled={saveMutation.isPending}>
                                    {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Penyaluran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Penyaluran;
