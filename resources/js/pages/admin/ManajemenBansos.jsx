import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Plus, Edit2, Trash2, Search, Package, X } from 'lucide-react';

function ManajemenBansos() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [form, setForm] = useState({ nama_bansos: '', deskripsi: '', kuota: '', anggaran_per_orang: '', is_active: true });
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ['bansos', search, page],
        queryFn: () => api.get('/bansos', { params: { search, page } }).then(res => res.data),
    });

    const saveMutation = useMutation({
        mutationFn: (formData) => editData
            ? api.put(`/bansos/${editData.id}`, formData)
            : api.post('/bansos', formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bansos'] });
            closeModal();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => api.delete(`/bansos/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bansos'] }),
    });

    const openModal = (item = null) => {
        if (item) {
            setEditData(item);
            setForm({ nama_bansos: item.nama_bansos, deskripsi: item.deskripsi || '', kuota: item.kuota, anggaran_per_orang: item.anggaran_per_orang, is_active: item.is_active });
        } else {
            setEditData(null);
            setForm({ nama_bansos: '', deskripsi: '', kuota: '', anggaran_per_orang: '', is_active: true });
        }
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); setEditData(null); };

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(form);
    };

    const handleDelete = (id) => {
        if (confirm('Yakin ingin menghapus jenis bansos ini?')) deleteMutation.mutate(id);
    };

    const formatCurrency = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v);

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Manajemen Jenis Bansos</h1>
                    <p>Kelola program bantuan sosial yang tersedia</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <Plus size={18} /> Tambah Bansos
                </button>
            </div>

            <div className="card">
                <div className="card-header">
                    <div className="search-input" style={{ maxWidth: 320 }}>
                        <Search />
                        <input placeholder="Cari jenis bansos..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Nama Program</th>
                                <th>Kuota</th>
                                <th>Anggaran/Orang</th>
                                <th>Pengajuan</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></td></tr>
                            ) : data?.data?.length === 0 ? (
                                <tr><td colSpan={6}><div className="empty-state"><Package size={48} /><h3>Belum ada data</h3><p>Tambahkan jenis bansos baru</p></div></td></tr>
                            ) : data?.data?.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{item.nama_bansos}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.deskripsi}</div>
                                    </td>
                                    <td><span style={{ fontWeight: 600 }}>{item.kuota}</span></td>
                                    <td>{formatCurrency(item.anggaran_per_orang)}</td>
                                    <td><span className="badge badge-diproses"><span className="badge-dot"></span>{item.pengajuan_count || 0}</span></td>
                                    <td><span className={`badge ${item.is_active ? 'badge-active' : 'badge-inactive'}`}><span className="badge-dot"></span>{item.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.375rem' }}>
                                            <button className="btn btn-outline btn-sm" onClick={() => openModal(item)}><Edit2 size={14} /></button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}><Trash2 size={14} /></button>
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

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editData ? 'Edit Jenis Bansos' : 'Tambah Jenis Bansos'}</h3>
                            <button className="modal-close" onClick={closeModal}><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Nama Program</label>
                                    <input className="form-input" value={form.nama_bansos} onChange={(e) => setForm({...form, nama_bansos: e.target.value})} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Deskripsi</label>
                                    <textarea className="form-textarea" value={form.deskripsi} onChange={(e) => setForm({...form, deskripsi: e.target.value})} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Kuota</label>
                                        <input type="number" className="form-input" value={form.kuota} onChange={(e) => setForm({...form, kuota: e.target.value})} required min="0" />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Anggaran/Orang (Rp)</label>
                                        <input type="number" className="form-input" value={form.anggaran_per_orang} onChange={(e) => setForm({...form, anggaran_per_orang: e.target.value})} required min="0" />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                        <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({...form, is_active: e.target.checked})} />
                                        <span className="form-label" style={{ marginBottom: 0 }}>Program Aktif</span>
                                    </label>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline" onClick={closeModal}>Batal</button>
                                <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
                                    {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManajemenBansos;
