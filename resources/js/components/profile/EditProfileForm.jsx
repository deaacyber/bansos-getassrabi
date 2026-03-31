import React, { useState, useEffect } from 'react';
import { X, Save, User, Mail, AlertCircle, Shield } from 'lucide-react';
import api from '../../api/axios';

function EditProfileForm({ profile, isOpen, onClose, onSuccess }) {
    const [form, setForm] = useState({ nama: '', email: '' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (profile && isOpen) {
            setForm({ nama: profile.nama || '', email: profile.email || '' });
            setErrors({});
        }
    }, [profile, isOpen]);

    const validate = () => {
        const errs = {};
        if (!form.nama.trim()) errs.nama = 'Nama wajib diisi.';
        if (!form.email.trim()) {
            errs.email = 'Email wajib diisi.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            errs.email = 'Format email tidak valid.';
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSaving(true);
        try {
            const res = await api.put('/profile', form);
            onSuccess(res.data);
            onClose();
        } catch (err) {
            if (err.response?.status === 422) {
                const serverErrors = {};
                const errData = err.response.data.errors || {};
                Object.keys(errData).forEach(key => {
                    serverErrors[key] = errData[key][0];
                });
                setErrors(serverErrors);
            } else {
                setErrors({ general: err.response?.data?.message || 'Terjadi kesalahan.' });
            }
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3><Edit3Icon /> Edit Profil</h3>
                    <button className="modal-close" onClick={onClose}><X size={16} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {errors.general && (
                            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                                <AlertCircle size={16} />
                                {errors.general}
                            </div>
                        )}

                        {/* Nama KTP (read-only) */}
                        {profile?.nama_ktp && (
                            <div className="form-group">
                                <label className="form-label">
                                    <Shield size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} />
                                    Nama KTP <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 400 }}>(tidak dapat diubah)</span>
                                </label>
                                <input
                                    className="form-input"
                                    value={profile.nama_ktp}
                                    disabled
                                    style={{ opacity: 0.7, cursor: 'not-allowed', background: 'var(--bg-secondary, #f1f5f9)' }}
                                />
                            </div>
                        )}

                        {/* Nama (editable) */}
                        <div className="form-group">
                            <label className="form-label">
                                <User size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} />
                                Nama Pengguna
                            </label>
                            <input
                                className={`form-input ${errors.nama ? 'error' : ''}`}
                                value={form.nama}
                                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                                placeholder="Masukkan nama pengguna"
                                id="input-profile-nama"
                            />
                            {errors.nama && <div className="form-error">{errors.nama}</div>}
                        </div>

                        {/* Email */}
                        <div className="form-group">
                            <label className="form-label">
                                <Mail size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} />
                                Email
                            </label>
                            <input
                                type="email"
                                className={`form-input ${errors.email ? 'error' : ''}`}
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                placeholder="Masukkan alamat email"
                                id="input-profile-email"
                            />
                            {errors.email && <div className="form-error">{errors.email}</div>}
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-outline" onClick={onClose}>Batal</button>
                        <button type="submit" className="btn btn-primary" disabled={saving} id="btn-save-profile">
                            {saving ? 'Menyimpan...' : <><Save size={16} /> Simpan Perubahan</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function Edit3Icon() {
    return <span style={{ display: 'inline-flex', marginRight: 8, verticalAlign: 'middle' }}>✏️</span>;
}

export default EditProfileForm;
