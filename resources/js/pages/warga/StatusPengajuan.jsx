import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { ClipboardList, Clock, Eye, CheckCircle, XCircle, Truck, FileText, Image, X } from 'lucide-react';

function StatusPengajuan() {
    const [lightboxImg, setLightboxImg] = useState(null);

    const { data, isLoading } = useQuery({
        queryKey: ['warga-pengajuan'],
        queryFn: () => api.get('/pengajuan/user').then(res => res.data),
    });

    const statusConfig = {
        pending: { icon: Clock, color: '#f59e0b', bg: '#fffbeb', label: 'Menunggu Verifikasi' },
        diproses: { icon: Eye, color: '#0ea5e9', bg: '#f0f9ff', label: 'Sedang Diproses' },
        disetujui: { icon: CheckCircle, color: '#10b981', bg: '#ecfdf5', label: 'Disetujui' },
        ditolak: { icon: XCircle, color: '#ef4444', bg: '#fef2f2', label: 'Ditolak' },
    };

    const steps = ['pending', 'diproses', 'disetujui'];

    const getStepIndex = (status) => {
        if (status === 'ditolak') return -1;
        return steps.indexOf(status);
    };

    const isImage = (path) => /\.(jpg|jpeg|png|gif|webp)$/i.test(path);

    if (isLoading) {
        return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner"></div></div>;
    }

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Status Pengajuan</h1>
                <p>Pantau progres pengajuan bantuan sosial Anda</p>
            </div>

            {data?.data?.length === 0 ? (
                <div className="card">
                    <div className="empty-state" style={{ padding: '4rem 2rem' }}>
                        <ClipboardList size={64} />
                        <h3>Belum Ada Pengajuan</h3>
                        <p>Anda belum mengajukan bantuan sosial apapun.</p>
                    </div>
                </div>
            ) : (
                data?.data?.map((item, i) => {
                    const config = statusConfig[item.status];
                    const Icon = config.icon;
                    const stepIdx = getStepIndex(item.status);

                    return (
                        <div key={item.id} className="card" style={{ marginBottom: '1rem', animationDelay: `${i * 0.1}s` }}>
                            <div className="card-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                                    <div>
                                        <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{item.jenis_bansos?.nama_bansos}</h3>
                                        <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>Diajukan: {new Date(item.tanggal_pengajuan).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                    </div>
                                    <span className={`badge badge-${item.status}`} style={{ fontSize: '0.8125rem', padding: '0.375rem 1rem' }}>
                                        <Icon size={14} /> {config.label}
                                    </span>
                                </div>

                                {/* Progress Steps */}
                                {item.status !== 'ditolak' && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: '1rem' }}>
                                        {['Pending', 'Diproses', 'Disetujui', 'Disalurkan'].map((step, j) => {
                                            const isComplete = j <= stepIdx || (j === 3 && item.penyaluran);
                                            const isCurrent = j === stepIdx + 1 && !item.penyaluran;
                                            return (
                                                <React.Fragment key={j}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                                                        <div style={{
                                                            width: 32, height: 32, borderRadius: '50%',
                                                            background: isComplete ? '#10b981' : isCurrent ? '#4f46e5' : '#e2e8f0',
                                                            color: isComplete || isCurrent ? 'white' : '#94a3b8',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: '0.75rem', fontWeight: 700,
                                                            transition: 'all 0.3s ease',
                                                        }}>
                                                            {isComplete ? <CheckCircle size={16} /> : j + 1}
                                                        </div>
                                                        <span style={{ fontSize: '0.6875rem', color: isComplete ? '#10b981' : '#94a3b8', marginTop: 4, fontWeight: 500 }}>{step}</span>
                                                    </div>
                                                    {j < 3 && (
                                                        <div style={{
                                                            flex: 1, height: 3, borderRadius: 2,
                                                            background: j < stepIdx || (j < 3 && item.penyaluran) ? '#10b981' : '#e2e8f0',
                                                            marginBottom: 18,
                                                            transition: 'background 0.3s ease',
                                                        }} />
                                                    )}
                                                </React.Fragment>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Submitted Kriteria Details */}
                                {item.details && item.details.length > 0 && (
                                    <div style={{
                                        padding: '1rem', background: '#f8fafc', borderRadius: 10,
                                        border: '1px solid #e2e8f0', marginBottom: '0.75rem',
                                    }}>
                                        <h4 style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.75rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <FileText size={14} /> Dokumen & Data yang Diajukan
                                        </h4>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            {item.details.map((detail) => (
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
                                                            isImage(detail.file_path) ? (
                                                                <span
                                                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', cursor: 'pointer', color: '#4f46e5' }}
                                                                    onClick={() => setLightboxImg(`/storage/${detail.file_path}`)}
                                                                >
                                                                    <Image size={14} /> Lihat Gambar
                                                                </span>
                                                            ) : (
                                                                <a
                                                                    href={`/storage/${detail.file_path}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#4f46e5', textDecoration: 'none' }}
                                                                >
                                                                    <FileText size={14} /> Lihat File
                                                                </a>
                                                            )
                                                        ) : (
                                                            detail.value || '-'
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {item.status === 'ditolak' && (
                                    <div style={{ padding: '0.875rem', background: '#fef2f2', borderRadius: 10, border: '1px solid rgba(239,68,68,0.15)', fontSize: '0.8125rem', color: '#991b1b' }}>
                                        <strong>Alasan Penolakan:</strong> {item.keterangan_admin || 'Tidak ada keterangan.'}
                                    </div>
                                )}

                                {item.penyaluran && (
                                    <div style={{ padding: '0.875rem', background: '#ecfdf5', borderRadius: 10, border: '1px solid rgba(16,185,129,0.15)', fontSize: '0.8125rem', color: '#065f46', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Truck size={16} />
                                        <span>Disalurkan pada {new Date(item.penyaluran.tanggal_salur).toLocaleDateString('id-ID')} via <strong>{item.penyaluran.metode}</strong></span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })
            )}

            {/* Image Lightbox */}
            {lightboxImg && (
                <div
                    style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', zIndex: 9999, cursor: 'pointer',
                    }}
                    onClick={() => setLightboxImg(null)}
                >
                    <button
                        onClick={() => setLightboxImg(null)}
                        style={{
                            position: 'absolute', top: 16, right: 16,
                            width: 40, height: 40, borderRadius: '50%',
                            background: 'rgba(255,255,255,0.2)', border: 'none',
                            color: 'white', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <X size={20} />
                    </button>
                    <img
                        src={lightboxImg}
                        alt="Preview"
                        style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, objectFit: 'contain' }}
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
}

export default StatusPengajuan;
