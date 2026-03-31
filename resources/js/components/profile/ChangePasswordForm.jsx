import React, { useState } from 'react';
import { X, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../../api/axios';

function ChangePasswordForm({ isOpen, onClose }) {
    const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [showPasswords, setShowPasswords] = useState({
        current: false, new: false, confirm: false,
    });
    const [success, setSuccess] = useState(false);

    const resetForm = () => {
        setForm({ current_password: '', password: '', password_confirmation: '' });
        setErrors({});
        setSuccess(false);
        setShowPasswords({ current: false, new: false, confirm: false });
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const validate = () => {
        const errs = {};
        if (!form.current_password) errs.current_password = 'Password saat ini wajib diisi.';
        if (!form.password) {
            errs.password = 'Password baru wajib diisi.';
        } else if (form.password.length < 8) {
            errs.password = 'Password baru minimal 8 karakter.';
        }
        if (form.password !== form.password_confirmation) {
            errs.password_confirmation = 'Konfirmasi password tidak sesuai.';
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSaving(true);
        try {
            await api.put('/profile/password', form);
            setSuccess(true);
            setTimeout(() => {
                handleClose();
            }, 1500);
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

    const PasswordInput = ({ label, name, value, error, showKey }) => (
        <div className="form-group">
            <label className="form-label">
                <Lock size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} />
                {label}
            </label>
            <div style={{ position: 'relative' }}>
                <input
                    type={showPasswords[showKey] ? 'text' : 'password'}
                    className={`form-input ${error ? 'error' : ''}`}
                    value={value}
                    onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                    placeholder={label}
                    id={`input-${name}`}
                />
                <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, [showKey]: !showPasswords[showKey] })}
                    style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-secondary)', padding: 4,
                    }}
                >
                    {showPasswords[showKey] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>
            {error && <div className="form-error">{error}</div>}
        </div>
    );

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>🔒 Ganti Password</h3>
                    <button className="modal-close" onClick={handleClose}><X size={16} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {success && (
                            <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
                                <CheckCircle size={16} />
                                Password berhasil diubah!
                            </div>
                        )}
                        {errors.general && (
                            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                                <AlertCircle size={16} />
                                {errors.general}
                            </div>
                        )}
                        <PasswordInput label="Password Saat Ini" name="current_password" value={form.current_password} error={errors.current_password} showKey="current" />
                        <PasswordInput label="Password Baru" name="password" value={form.password} error={errors.password} showKey="new" />
                        <PasswordInput label="Konfirmasi Password Baru" name="password_confirmation" value={form.password_confirmation} error={errors.password_confirmation} showKey="confirm" />
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-outline" onClick={handleClose}>Batal</button>
                        <button type="submit" className="btn btn-primary" disabled={saving || success} id="btn-save-password">
                            {saving ? 'Menyimpan...' : success ? <><CheckCircle size={16} /> Berhasil</> : <><Lock size={16} /> Ubah Password</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ChangePasswordForm;
