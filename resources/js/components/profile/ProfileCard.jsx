import React from 'react';
import { User, Mail, Shield, Edit3, Lock, Camera } from 'lucide-react';

function ProfileCardSkeleton() {
    return (
        <div className="profile-card animate-fade-in">
            <div className="profile-card-banner" />
            <div className="profile-card-body">
                <div className="profile-avatar-wrapper">
                    <div className="profile-avatar skeleton-pulse" />
                </div>
                <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                    <div className="skeleton-line" style={{ width: 160, height: 20, margin: '0 auto 0.5rem' }} />
                    <div className="skeleton-line" style={{ width: 200, height: 14, margin: '0 auto 0.75rem' }} />
                    <div className="skeleton-line" style={{ width: 80, height: 24, margin: '0 auto', borderRadius: 20 }} />
                </div>
                <div className="profile-card-actions" style={{ marginTop: '1.5rem' }}>
                    <div className="skeleton-line" style={{ width: 130, height: 40, borderRadius: 10 }} />
                    <div className="skeleton-line" style={{ width: 150, height: 40, borderRadius: 10 }} />
                </div>
            </div>
        </div>
    );
}

function ProfileCard({ profile, isLoading, onEditProfile, onChangePassword, onPhotoClick }) {
    if (isLoading) return <ProfileCardSkeleton />;

    const roleBadgeClass = profile?.role === 'admin' ? 'badge-admin-role' : 'badge-warga-role';
    const roleLabel = profile?.role === 'admin' ? 'Administrator' : 'Warga';

    return (
        <div className="profile-card animate-fade-in">
            {/* Banner */}
            <div className="profile-card-banner" />

            {/* Body */}
            <div className="profile-card-body">
                {/* Avatar */}
                <div className="profile-avatar-wrapper" onClick={onPhotoClick} title="Ganti foto profil">
                    {profile?.photo_url ? (
                        <img
                            src={profile.photo_url}
                            alt={profile.nama || profile.nama_ktp}
                            className="profile-avatar"
                        />
                    ) : (
                        <div className="profile-avatar profile-avatar-default">
                            <User size={40} />
                        </div>
                    )}
                    <div className="profile-avatar-overlay">
                        <Camera size={20} />
                    </div>
                </div>

                {/* Info */}
                <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                    <h2 className="profile-name">{profile?.nama || profile?.nama_ktp}</h2>
                    <div className="profile-email">
                        <Mail size={14} />
                        {profile?.email}
                    </div>
                    <span className={`badge ${roleBadgeClass}`}>
                        <Shield size={12} />
                        {roleLabel}
                    </span>
                </div>

                {/* Meta */}
                {profile?.created_at && (
                    <div className="profile-meta">
                        Bergabung sejak {new Date(profile.created_at).toLocaleDateString('id-ID', {
                            year: 'numeric', month: 'long', day: 'numeric'
                        })}
                    </div>
                )}

                {/* Actions */}
                <div className="profile-card-actions">
                    <button className="btn btn-primary" onClick={onEditProfile} id="btn-edit-profile">
                        <Edit3 size={16} />
                        Edit Profil
                    </button>
                    <button className="btn btn-outline" onClick={onChangePassword} id="btn-change-password">
                        <Lock size={16} />
                        Ganti Password
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProfileCard;
