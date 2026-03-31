import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import ProfileCard from '../components/profile/ProfileCard';
import EditProfileForm from '../components/profile/EditProfileForm';
import UploadPhoto from '../components/profile/UploadPhoto';
import ChangePasswordForm from '../components/profile/ChangePasswordForm';
import { CheckCircle, AlertCircle } from 'lucide-react';

function Profile() {
    const queryClient = useQueryClient();
    const { updateUser, refreshUser } = useAuth();
    const [editOpen, setEditOpen] = useState(false);
    const [photoOpen, setPhotoOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast(null), 3500);
    };

    const { data, isLoading } = useQuery({
        queryKey: ['profile'],
        queryFn: () => api.get('/profile').then(res => res.data),
    });

    const profile = data?.data;

    const handleEditSuccess = (resData) => {
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        if (resData.data) {
            updateUser({
                nama: resData.data.nama,
                nama_ktp: resData.data.nama_ktp,
                email: resData.data.email
            });
        }
        showToast('success', resData.message || 'Profil berhasil diperbarui.');
    };

    const handlePhotoSuccess = async (resData) => {
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        // Re-fetch full user from API to get server-generated photo_url with cache-busting
        await refreshUser();
        showToast('success', resData.message || 'Foto profil berhasil diperbarui.');
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1>Pengaturan Profil</h1>
                <p>Kelola informasi akun dan foto profil Anda</p>
            </div>

            {/* Toast notification */}
            {toast && (
                <div className={`alert alert-${toast.type}`} style={{ marginBottom: '1.5rem' }}>
                    {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    {toast.text}
                </div>
            )}

            <div className="profile-page-layout">
                <ProfileCard
                    profile={profile}
                    isLoading={isLoading}
                    onEditProfile={() => setEditOpen(true)}
                    onChangePassword={() => setPasswordOpen(true)}
                    onPhotoClick={() => setPhotoOpen(true)}
                />
            </div>

            {/* Modals */}
            <EditProfileForm
                profile={profile}
                isOpen={editOpen}
                onClose={() => setEditOpen(false)}
                onSuccess={handleEditSuccess}
            />
            <UploadPhoto
                isOpen={photoOpen}
                onClose={() => setPhotoOpen(false)}
                onSuccess={handlePhotoSuccess}
            />
            <ChangePasswordForm
                isOpen={passwordOpen}
                onClose={() => setPasswordOpen(false)}
            />
        </div>
    );
}

export default Profile;
