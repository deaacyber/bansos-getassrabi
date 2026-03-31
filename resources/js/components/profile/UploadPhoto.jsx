import React, { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import { X, Upload, Crop, Check, AlertCircle, ImagePlus } from 'lucide-react';
import api from '../../api/axios';

/**
 * Utility: create a cropped image blob from canvas
 */
async function getCroppedImg(imageSrc, pixelCrop) {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
    );

    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.92);
    });
}

function createImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.addEventListener('load', () => resolve(img));
        img.addEventListener('error', (e) => reject(e));
        img.crossOrigin = 'anonymous';
        img.src = url;
    });
}

function UploadPhoto({ isOpen, onClose, onSuccess }) {
    const [imageSrc, setImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [step, setStep] = useState('select'); // select | crop | confirm
    const [croppedPreview, setCroppedPreview] = useState(null);
    const fileInputRef = useRef(null);
    const dropZoneRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const resetState = () => {
        setImageSrc(null);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setUploading(false);
        setError('');
        setStep('select');
        setCroppedPreview(null);
        setIsDragging(false);
    };

    const handleClose = () => {
        resetState();
        onClose();
    };

    const validateFile = (file) => {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type)) {
            setError('Format file harus JPG, JPEG, atau PNG.');
            return false;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError('Ukuran file maksimal 2MB.');
            return false;
        }
        setError('');
        return true;
    };

    const onFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!validateFile(file)) return;

        const reader = new FileReader();
        reader.addEventListener('load', () => {
            setImageSrc(reader.result);
            setStep('crop');
        });
        reader.readAsDataURL(file);
    };

    // Drag & drop handlers
    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };
    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };
    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };
    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        if (!validateFile(file)) return;

        const reader = new FileReader();
        reader.addEventListener('load', () => {
            setImageSrc(reader.result);
            setStep('crop');
        });
        reader.readAsDataURL(file);
    };

    const onCropComplete = useCallback((_, croppedPixels) => {
        setCroppedAreaPixels(croppedPixels);
    }, []);

    const handleCropDone = async () => {
        if (!croppedAreaPixels || !imageSrc) return;
        try {
            const blob = await getCroppedImg(imageSrc, croppedAreaPixels);
            const previewUrl = URL.createObjectURL(blob);
            setCroppedPreview({ url: previewUrl, blob });
            setStep('confirm');
        } catch {
            setError('Gagal memproses gambar.');
        }
    };

    const handleUpload = async () => {
        if (!croppedPreview?.blob) return;

        setUploading(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('photo', croppedPreview.blob, 'profile.jpg');

            const res = await api.post('/profile/photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            onSuccess(res.data);
            handleClose();
        } catch (err) {
            if (err.response?.status === 422) {
                const msgs = err.response.data.errors?.photo;
                setError(msgs ? msgs[0] : 'File tidak valid.');
            } else {
                setError(err.response?.data?.message || 'Gagal mengunggah foto.');
            }
        } finally {
            setUploading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-content animate-scale-in" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>📷 {step === 'select' ? 'Pilih Foto' : step === 'crop' ? 'Crop Foto' : 'Konfirmasi'}</h3>
                    <button className="modal-close" onClick={handleClose}><X size={16} /></button>
                </div>

                <div className="modal-body">
                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    {/* Step 1: File Selection */}
                    {step === 'select' && (
                        <div
                            ref={dropZoneRef}
                            className={`upload-drop-zone ${isDragging ? 'dragging' : ''}`}
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/jpg,image/png"
                                onChange={onFileChange}
                                style={{ display: 'none' }}
                                id="input-photo-upload"
                            />
                            <div className="upload-drop-icon">
                                <ImagePlus size={32} />
                            </div>
                            <p className="upload-drop-text">
                                Klik atau seret foto ke sini
                            </p>
                            <p className="upload-drop-hint">
                                JPG, JPEG, PNG • Maks 2MB
                            </p>
                        </div>
                    )}

                    {/* Step 2: Crop */}
                    {step === 'crop' && imageSrc && (
                        <div>
                            <div className="crop-container">
                                <Cropper
                                    image={imageSrc}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1}
                                    cropShape="round"
                                    showGrid={false}
                                    onCropChange={setCrop}
                                    onZoomChange={setZoom}
                                    onCropComplete={onCropComplete}
                                />
                            </div>
                            <div className="crop-zoom-control">
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Zoom</span>
                                <input
                                    type="range"
                                    min={1}
                                    max={3}
                                    step={0.1}
                                    value={zoom}
                                    onChange={(e) => setZoom(Number(e.target.value))}
                                    className="crop-zoom-slider"
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 3: Confirm */}
                    {step === 'confirm' && croppedPreview && (
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                Apakah Anda yakin ingin menggunakan foto ini?
                            </p>
                            <div className="upload-confirm-preview">
                                <img src={croppedPreview.url} alt="Preview" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    {step === 'crop' && (
                        <>
                            <button className="btn btn-outline" onClick={() => { setStep('select'); setImageSrc(null); }}>
                                Pilih Ulang
                            </button>
                            <button className="btn btn-primary" onClick={handleCropDone}>
                                <Crop size={16} /> Crop
                            </button>
                        </>
                    )}
                    {step === 'confirm' && (
                        <>
                            <button className="btn btn-outline" onClick={() => setStep('crop')} disabled={uploading}>
                                Crop Ulang
                            </button>
                            <button className="btn btn-success" onClick={handleUpload} disabled={uploading} id="btn-upload-photo">
                                {uploading ? (
                                    <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Mengunggah...</>
                                ) : (
                                    <><Upload size={16} /> Upload Foto</>
                                )}
                            </button>
                        </>
                    )}
                    {step === 'select' && (
                        <button className="btn btn-outline" onClick={handleClose}>Batal</button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default UploadPhoto;
