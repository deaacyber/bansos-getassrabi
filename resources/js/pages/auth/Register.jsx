import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { UserPlus, Mail, Lock, User, CreditCard, AlertCircle, Sun, Moon } from 'lucide-react';

function Register() {
    const { register } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nama: '', email: '', password: '', password_confirmation: '', nik: '', nama_lengkap: '',
    });
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setErrors({});
        setLoading(true);

        try {
            await register(formData);
            navigate('/warga');
        } catch (err) {
            if (err.response?.data?.errors) {
                setErrors(err.response.data.errors);
            } else {
                setError(err.response?.data?.message || 'Registrasi gagal.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        { name: 'nama', label: 'Nama Pengguna', type: 'text', icon: User, placeholder: 'Nama untuk login' },
        { name: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'nama@email.com' },
        { name: 'nik', label: 'NIK (16 digit)', type: 'text', icon: CreditCard, placeholder: '3201012345670001', maxLength: 16 },
        { name: 'nama_lengkap', label: 'Nama Lengkap', type: 'text', icon: User, placeholder: 'Nama sesuai KTP' },
        { name: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: 'Min. 8 karakter' },
        { name: 'password_confirmation', label: 'Konfirmasi Password', type: 'password', icon: Lock, placeholder: 'Ulangi password' },
    ];

    return (
        <div className="auth-page">
            <div className="auth-card" style={{ maxWidth: 480 }}>
                {/* Theme Toggle */}
                <button
                    type="button"
                    className="theme-toggle"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                    title={theme === 'dark' ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
                >
                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <div className="auth-logo-img"><img src="/img/logo.png" alt="Logo" /></div>
                    <h1>Daftar Akun</h1>
                    <p className="subtitle">Buat akun baru untuk mengajukan bantuan sosial</p>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {fields.map(field => (
                        <div className="form-group" key={field.name}>
                            <label className="form-label">{field.label}</label>
                            <div style={{ position: 'relative' }}>
                                <field.icon size={18} className="auth-input-icon" />
                                <input
                                    type={field.type}
                                    name={field.name}
                                    className={`form-input ${errors[field.name] ? 'error' : ''}`}
                                    style={{ paddingLeft: '2.5rem' }}
                                    placeholder={field.placeholder}
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    maxLength={field.maxLength}
                                    required
                                />
                            </div>
                            {errors[field.name] && <p className="form-error">{errors[field.name][0]}</p>}
                        </div>
                    ))}

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
                        {loading ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></div> : <><UserPlus size={18} /> Daftar</>}
                    </button>
                </form>

                <div className="auth-link">
                    Sudah punya akun? <Link to="/login">Masuk</Link>
                </div>
            </div>
        </div>
    );
}

export default Register;
