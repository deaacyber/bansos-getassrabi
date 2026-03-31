import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Save, User, MapPin, Banknote, Users, AlertCircle, CheckCircle } from 'lucide-react';

function Profile() {
    const queryClient = useQueryClient();
    const [form, setForm] = useState({ nama_lengkap: '', alamat: '', penghasilan: '', jumlah_tanggungan: '' });
    const [message, setMessage] = useState({ type: '', text: '' });

    const { data, isLoading } = useQuery({
        queryKey: ['warga-profile'],
        queryFn: () => api.get('/warga/profile').then(res => res.data),
    });

    useEffect(() => {
        if (data?.data) {
            setForm({
                nama_lengkap: data.data.nama_lengkap || '',
                alamat: data.data.alamat || '',
                penghasilan: data.data.penghasilan || '',
                jumlah_tanggungan: data.data.jumlah_tanggungan || '',
            });
        }
    }, [data]);

    const updateMutation = useMutation({
        mutationFn: (formData) => api.post('/warga/profile', formData),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['warga-profile'] });
            // Also invalidate admin warga list so admin panel sees updated data
            queryClient.invalidateQueries({ queryKey: ['admin-warga'] });
            setMessage({ type: 'success', text: res.data.message });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        },
        onError: (err) => {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal memperbarui profil.' });
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        updateMutation.mutate(form);
    };

    if (isLoading) {
        return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner"></div></div>;
    }

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Profil Saya</h1>
                <p>Kelola data profil dan informasi ekonomi Anda</p>
            </div>

            {message.text && (
                <div className={`alert alert-${message.type}`}>
                    {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    {message.text}
                </div>
            )}

            <div className="card">
                <div className="card-header">
                    <h2><User size={18} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }} />Informasi Profil</h2>
                </div>
                <div className="card-body">
                    {data?.data && (
                        <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: 12, marginBottom: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap', fontSize: '0.8125rem' }}>
                            <div><span style={{ color: '#64748b' }}>NIK:</span> <strong style={{ fontFamily: 'monospace' }}>{data.data.nik}</strong></div>
                            <div><span style={{ color: '#64748b' }}>Terdaftar:</span> <strong>{new Date(data.data.created_at).toLocaleDateString('id-ID')}</strong></div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label"><User size={14} style={{ display: 'inline', marginRight: 4 }} />Nama Lengkap</label>
                            <input className="form-input" value={form.nama_lengkap} onChange={(e) => setForm({...form, nama_lengkap: e.target.value})} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label"><MapPin size={14} style={{ display: 'inline', marginRight: 4 }} />Alamat Lengkap</label>
                            <textarea className="form-textarea" value={form.alamat} onChange={(e) => setForm({...form, alamat: e.target.value})} placeholder="Jl., RT/RW, Kelurahan, Kecamatan..." />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label"><Banknote size={14} style={{ display: 'inline', marginRight: 4 }} />Penghasilan (Rp/bulan)</label>
                                <input type="number" className="form-input" value={form.penghasilan} onChange={(e) => setForm({...form, penghasilan: e.target.value})} min="0" placeholder="0" />
                            </div>
                            <div className="form-group">
                                <label className="form-label"><Users size={14} style={{ display: 'inline', marginRight: 4 }} />Jumlah Tanggungan</label>
                                <input type="number" className="form-input" value={form.jumlah_tanggungan} onChange={(e) => setForm({...form, jumlah_tanggungan: e.target.value})} min="0" placeholder="0" />
                            </div>
                        </div>

                        <div style={{ marginTop: '0.5rem' }}>
                            <button type="submit" className="btn btn-primary" disabled={updateMutation.isPending}>
                                {updateMutation.isPending ? 'Menyimpan...' : <><Save size={16} /> Simpan Perubahan</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Profile;
