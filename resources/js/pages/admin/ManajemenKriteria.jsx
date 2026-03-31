import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Plus, Edit2, Trash2, Search, ListChecks, X, FileText, Hash, Type } from 'lucide-react';

function ManajemenKriteria() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [form, setForm] = useState({ name: '', type: 'text', is_required: true });
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ['kriteria', search, page],
        queryFn: () => api.get('/kriteria', { params: { search, page } }).then(res => res.data),
    });

    const saveMutation = useMutation({
        mutationFn: (formData) => editData
            ? api.put(`/kriteria/${editData.id}`, formData)
            : api.post('/kriteria', formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['kriteria'] });
            closeModal();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => api.delete(`/kriteria/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kriteria'] }),
    });

    const openModal = (item = null) => {
        if (item) {
            setEditData(item);
            setForm({ name: item.name, type: item.type, is_required: item.is_required });
        } else {
            setEditData(null);
            setForm({ name: '', type: 'text', is_required: true });
        }
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); setEditData(null); };

    const handleSubmit = (e) => {
        e.preventDefault();
        saveMutation.mutate(form);
    };

    const handleDelete = (id) => {
        if (confirm('Yakin ingin menghapus kriteria ini?')) deleteMutation.mutate(id);
    };

    const typeConfig = {
        text: { icon: Type, label: 'Teks', color: '#4f46e5', bg: '#eef2ff' },
        number: { icon: Hash, label: 'Angka', color: '#0ea5e9', bg: '#f0f9ff' },
        file: { icon: FileText, label: 'File/Gambar', color: '#f59e0b', bg: '#fffbeb' },
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Manajemen Kriteria</h1>
                    <p>Kelola kriteria persyaratan pengajuan bantuan sosial</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <Plus size={18} /> Tambah Kriteria
                </button>
            </div>

            <div className="card">
                <div className="card-header">
                    <div className="search-input" style={{ maxWidth: 320 }}>
                        <Search />
                        <input placeholder="Cari kriteria..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Nama Kriteria</th>
                                <th>Tipe</th>
                                <th>Wajib</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }}></div></td></tr>
                            ) : data?.data?.length === 0 ? (
                                <tr><td colSpan={4}><div className="empty-state"><ListChecks size={48} /><h3>Belum ada data</h3><p>Tambahkan kriteria baru</p></div></td></tr>
                            ) : data?.data?.map((item) => {
                                const tc = typeConfig[item.type];
                                const TypeIcon = tc.icon;
                                return (
                                    <tr key={item.id}>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{item.name}</div>
                                        </td>
                                        <td>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                                                padding: '0.25rem 0.75rem', borderRadius: 8,
                                                background: tc.bg, color: tc.color,
                                                fontSize: '0.8125rem', fontWeight: 600,
                                            }}>
                                                <TypeIcon size={14} /> {tc.label}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge ${item.is_required ? 'badge-active' : 'badge-inactive'}`}>
                                                <span className="badge-dot"></span>
                                                {item.is_required ? 'Wajib' : 'Opsional'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.375rem' }}>
                                                <button className="btn btn-outline btn-sm" onClick={() => openModal(item)}><Edit2 size={14} /></button>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}><Trash2 size={14} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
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
                            <h3>{editData ? 'Edit Kriteria' : 'Tambah Kriteria'}</h3>
                            <button className="modal-close" onClick={closeModal}><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Nama Kriteria</label>
                                    <input
                                        className="form-input"
                                        placeholder="Contoh: Foto Rumah, Slip Gaji, Penghasilan"
                                        value={form.name}
                                        onChange={(e) => setForm({...form, name: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Tipe Field</label>
                                    <select
                                        className="form-select"
                                        value={form.type}
                                        onChange={(e) => setForm({...form, type: e.target.value})}
                                    >
                                        <option value="text">Teks (input teks)</option>
                                        <option value="number">Angka (input angka)</option>
                                        <option value="file">File/Gambar (upload)</option>
                                    </select>
                                    <div style={{
                                        marginTop: '0.5rem', padding: '0.75rem',
                                        borderRadius: 8, fontSize: '0.8125rem',
                                        background: typeConfig[form.type].bg,
                                        color: typeConfig[form.type].color,
                                    }}>
                                        {form.type === 'text' && 'Warga akan mengisi field ini dengan teks bebas.'}
                                        {form.type === 'number' && 'Warga akan mengisi field ini dengan angka (misal: penghasilan).'}
                                        {form.type === 'file' && 'Warga akan mengupload file/gambar (misal: foto rumah, slip gaji).'}
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={form.is_required}
                                            onChange={(e) => setForm({...form, is_required: e.target.checked})}
                                        />
                                        <span className="form-label" style={{ marginBottom: 0 }}>Wajib Diisi</span>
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

export default ManajemenKriteria;
