import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Send, Package, AlertCircle, CheckCircle, Upload, X, Image, FileText, Hash, Type } from 'lucide-react';

function PengajuanForm() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [bansosId, setBansosId] = useState('');
    const [kriteriaValues, setKriteriaValues] = useState({});
    const [filePreviews, setFilePreviews] = useState({});
    const [message, setMessage] = useState({ type: '', text: '' });
    const [validationErrors, setValidationErrors] = useState({});
    const fileInputRefs = useRef({});

    const { data: bansosList } = useQuery({
        queryKey: ['bansos-active'],
        queryFn: () => api.get('/bansos', { params: { active_only: true } }).then(res => res.data),
    });

    const { data: kriteriaList, isLoading: kriteriaLoading } = useQuery({
        queryKey: ['kriteria-all'],
        queryFn: () => api.get('/kriteria', { params: { page: 1 } }).then(res => res.data),
    });

    const submitMutation = useMutation({
        mutationFn: (formData) => api.post('/pengajuan', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['warga-pengajuan'] });
            setMessage({ type: 'success', text: res.data.message });
            setBansosId('');
            setKriteriaValues({});
            setFilePreviews({});
            setValidationErrors({});
            setTimeout(() => navigate('/warga/status'), 2000);
        },
        onError: (err) => {
            const data = err.response?.data;
            if (data?.errors) {
                setValidationErrors(data.errors);
            }
            setMessage({ type: 'error', text: data?.message || 'Gagal mengirim pengajuan.' });
        },
    });

    const handleKriteriaChange = (kriteriaId, value) => {
        setKriteriaValues(prev => ({ ...prev, [`kriteria_${kriteriaId}`]: value }));
        setValidationErrors(prev => {
            const next = { ...prev };
            delete next[`kriteria_${kriteriaId}`];
            return next;
        });
    };

    const handleFileChange = (kriteriaId, e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setValidationErrors(prev => ({
                ...prev,
                [`kriteria_${kriteriaId}`]: 'Ukuran file maksimal 5MB.',
            }));
            return;
        }

        handleKriteriaChange(kriteriaId, file);

        // Generate preview for images
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setFilePreviews(prev => ({ ...prev, [`kriteria_${kriteriaId}`]: ev.target.result }));
            };
            reader.readAsDataURL(file);
        } else {
            setFilePreviews(prev => ({ ...prev, [`kriteria_${kriteriaId}`]: null }));
        }
    };

    const removeFile = (kriteriaId) => {
        setKriteriaValues(prev => {
            const next = { ...prev };
            delete next[`kriteria_${kriteriaId}`];
            return next;
        });
        setFilePreviews(prev => {
            const next = { ...prev };
            delete next[`kriteria_${kriteriaId}`];
            return next;
        });
        if (fileInputRefs.current[kriteriaId]) {
            fileInputRefs.current[kriteriaId].value = '';
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!bansosId) return;

        // Client-side validation
        const errors = {};
        const kriteria = kriteriaList?.data || [];
        kriteria.forEach(k => {
            const key = `kriteria_${k.id}`;
            if (k.is_required) {
                if (k.type === 'file' && !kriteriaValues[key]) {
                    errors[key] = `${k.name} wajib diupload.`;
                } else if (k.type !== 'file' && !kriteriaValues[key]) {
                    errors[key] = `${k.name} wajib diisi.`;
                }
            }
        });

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            setMessage({ type: 'error', text: 'Mohon lengkapi semua field yang wajib diisi.' });
            return;
        }

        // Build FormData
        const formData = new FormData();
        formData.append('bansos_id', bansosId);

        Object.entries(kriteriaValues).forEach(([key, value]) => {
            if (value instanceof File) {
                formData.append(key, value);
            } else if (value !== undefined && value !== null && value !== '') {
                formData.append(key, value);
            }
        });

        submitMutation.mutate(formData);
    };

    const selectedBansos = bansosList?.data?.find(b => b.id == bansosId);
    const kriteria = kriteriaList?.data || [];

    const formatCurrency = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v || 0);

    const typeIcons = {
        text: Type,
        number: Hash,
        file: Upload,
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Ajukan Bantuan Sosial</h1>
                <p>Pilih program bantuan dan lengkapi persyaratan yang diperlukan</p>
            </div>

            {message.text && (
                <div className={`alert alert-${message.type}`}>
                    {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    {message.text}
                </div>
            )}

            <div className="card">
                <div className="card-header">
                    <h2>Form Pengajuan</h2>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        {/* Step 1: Select Bansos */}
                        <div className="form-group">
                            <label className="form-label">Pilih Program Bantuan Sosial</label>
                            <select className="form-select" value={bansosId} onChange={(e) => setBansosId(e.target.value)} required>
                                <option value="">-- Pilih program bansos --</option>
                                {bansosList?.data?.map(b => (
                                    <option key={b.id} value={b.id}>{b.nama_bansos}</option>
                                ))}
                            </select>
                        </div>

                        {selectedBansos && (
                            <div style={{
                                padding: '1.25rem',
                                background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
                                borderRadius: 12,
                                marginBottom: '1.25rem',
                                border: '1px solid rgba(14, 165, 233, 0.2)',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <Package size={20} style={{ color: '#0ea5e9' }} />
                                    <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{selectedBansos.nama_bansos}</h3>
                                </div>
                                {selectedBansos.deskripsi && (
                                    <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '0.75rem', lineHeight: 1.6 }}>{selectedBansos.deskripsi}</p>
                                )}
                                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem' }}>
                                    <div><span style={{ color: '#64748b' }}>Anggaran: </span><strong>{formatCurrency(selectedBansos.anggaran_per_orang)}</strong></div>
                                    <div><span style={{ color: '#64748b' }}>Kuota: </span><strong>{selectedBansos.kuota} orang</strong></div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Dynamic Kriteria Fields */}
                        {bansosId && kriteria.length > 0 && (
                            <div style={{
                                padding: '1.25rem',
                                background: '#fafafa',
                                borderRadius: 12,
                                border: '1px solid #e2e8f0',
                                marginBottom: '1.25rem',
                            }}>
                                <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <FileText size={18} style={{ color: '#4f46e5' }} />
                                    Persyaratan Pengajuan
                                </h3>

                                {kriteriaLoading ? (
                                    <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem' }}>
                                        <div className="spinner"></div>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {kriteria.map((k) => {
                                            const fieldKey = `kriteria_${k.id}`;
                                            const KIcon = typeIcons[k.type];
                                            const hasError = validationErrors[fieldKey];

                                            return (
                                                <div key={k.id} className="form-group" style={{ marginBottom: 0 }}>
                                                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                        <KIcon size={14} style={{ color: '#64748b' }} />
                                                        {k.name}
                                                        {k.is_required && <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span>}
                                                    </label>

                                                    {k.type === 'text' && (
                                                        <input
                                                            type="text"
                                                            className="form-input"
                                                            placeholder={`Masukkan ${k.name.toLowerCase()}`}
                                                            value={kriteriaValues[fieldKey] || ''}
                                                            onChange={(e) => handleKriteriaChange(k.id, e.target.value)}
                                                            style={hasError ? { borderColor: '#ef4444' } : {}}
                                                        />
                                                    )}

                                                    {k.type === 'number' && (
                                                        <input
                                                            type="number"
                                                            className="form-input"
                                                            placeholder={`Masukkan ${k.name.toLowerCase()}`}
                                                            value={kriteriaValues[fieldKey] || ''}
                                                            onChange={(e) => handleKriteriaChange(k.id, e.target.value)}
                                                            style={hasError ? { borderColor: '#ef4444' } : {}}
                                                        />
                                                    )}

                                                    {k.type === 'file' && (
                                                        <div>
                                                            {!kriteriaValues[fieldKey] ? (
                                                                <label style={{
                                                                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                                    justifyContent: 'center', gap: '0.5rem',
                                                                    padding: '1.5rem', borderRadius: 12,
                                                                    border: `2px dashed ${hasError ? '#ef4444' : '#cbd5e1'}`,
                                                                    background: hasError ? '#fef2f2' : '#f8fafc',
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.2s ease',
                                                                }}>
                                                                    <Upload size={24} style={{ color: hasError ? '#ef4444' : '#94a3b8' }} />
                                                                    <span style={{ fontSize: '0.8125rem', color: hasError ? '#ef4444' : '#64748b', fontWeight: 500 }}>
                                                                        Klik untuk upload {k.name.toLowerCase()}
                                                                    </span>
                                                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                                        JPG, PNG, PDF, DOC (maks. 5MB)
                                                                    </span>
                                                                    <input
                                                                        type="file"
                                                                        ref={el => fileInputRefs.current[k.id] = el}
                                                                        accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                                                                        onChange={(e) => handleFileChange(k.id, e)}
                                                                        style={{ display: 'none' }}
                                                                    />
                                                                </label>
                                                            ) : (
                                                                <div style={{
                                                                    padding: '0.75rem', borderRadius: 12,
                                                                    border: '1px solid #e2e8f0',
                                                                    background: '#f8fafc',
                                                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                                                }}>
                                                                    {filePreviews[fieldKey] ? (
                                                                        <img
                                                                            src={filePreviews[fieldKey]}
                                                                            alt="Preview"
                                                                            style={{
                                                                                width: 64, height: 64, objectFit: 'cover',
                                                                                borderRadius: 8, border: '1px solid #e2e8f0',
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <div style={{
                                                                            width: 64, height: 64, borderRadius: 8,
                                                                            background: 'linear-gradient(135deg, #4f46e5, #0ea5e9)',
                                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                        }}>
                                                                            <FileText size={24} style={{ color: 'white' }} />
                                                                        </div>
                                                                    )}
                                                                    <div style={{ flex: 1 }}>
                                                                        <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                                                                            {kriteriaValues[fieldKey]?.name}
                                                                        </div>
                                                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                                            {(kriteriaValues[fieldKey]?.size / 1024).toFixed(1)} KB
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeFile(k.id)}
                                                                        style={{
                                                                            width: 32, height: 32, borderRadius: 8,
                                                                            border: '1px solid #e2e8f0', background: 'white',
                                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                            cursor: 'pointer', color: '#ef4444',
                                                                        }}
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {hasError && (
                                                        <span style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem', display: 'block' }}>
                                                            {validationErrors[fieldKey]}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {bansosId && kriteria.length === 0 && !kriteriaLoading && (
                            <div style={{
                                padding: '1rem', background: '#f0f9ff', borderRadius: 12,
                                border: '1px solid rgba(14, 165, 233, 0.2)', marginBottom: '1.25rem',
                                fontSize: '0.8125rem', color: '#0369a1',
                            }}>
                                Belum ada kriteria persyaratan yang ditentukan. Anda dapat langsung mengajukan.
                            </div>
                        )}

                        <div style={{
                            padding: '1rem',
                            background: '#fffbeb',
                            borderRadius: 12,
                            border: '1px solid rgba(245, 158, 11, 0.2)',
                            marginBottom: '1.25rem',
                            fontSize: '0.8125rem',
                            color: '#92400e',
                        }}>
                            <strong>Catatan:</strong> Pastikan profil Anda sudah lengkap sebelum mengajukan bantuan. Pengajuan akan diverifikasi oleh admin.
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg" disabled={submitMutation.isPending || !bansosId}>
                            {submitMutation.isPending ? 'Mengirim...' : <><Send size={18} /> Kirim Pengajuan</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default PengajuanForm;
