import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, User, FileText, ClipboardList, Bell, LogOut, Menu, X, Sun, Moon, ChevronLeft } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import api from '../api/axios';

const navItems = [
    { to: '/warga', icon: Home, label: 'Dashboard', end: true },
    { to: '/warga/profile', icon: User, label: 'Profil Saya' },
    { to: '/warga/pengajuan', icon: FileText, label: 'Ajukan Bansos' },
    { to: '/warga/status', icon: ClipboardList, label: 'Status Pengajuan' },
    { to: '/warga/notifikasi', icon: Bell, label: 'Notifikasi' },
];

function WargaLayout() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        api.get('/notifications/unread-count').then(res => setUnreadCount(res.data.count)).catch(() => {});
    }, []);

    // Close sidebar on route change (mobile)
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    // Prevent body scroll when mobile sidebar is open
    useEffect(() => {
        if (sidebarOpen) {
            document.body.classList.add('body-no-scroll');
        } else {
            document.body.classList.remove('body-no-scroll');
        }
        return () => document.body.classList.remove('body-no-scroll');
    }, [sidebarOpen]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div>
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`} style={{
                background: 'linear-gradient(180deg, #0c4a6e 0%, #0369a1 50%, #0284c7 100%)',
            }}>
                <div className="sidebar-logo">
                    <div className="logo-icon" style={{ background: 'transparent' }}>
                        <img src="/img/logo.png" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 'inherit' }} />
                    </div>
                    <h1>Desa Getassrabi</h1>
                    {/* Desktop collapse toggle */}
                    <button
                        className="sidebar-collapse-btn"
                        onClick={() => setCollapsed(!collapsed)}
                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <ChevronLeft />
                    </button>
                </div>
                <nav className="sidebar-nav">
                    {navItems.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                            title={collapsed ? item.label : undefined}
                        >
                            <item.icon />
                            <span>{item.label}</span>
                            {item.label === 'Notifikasi' && unreadCount > 0 && (
                                <span className="badge-count" style={{
                                    marginLeft: 'auto',
                                    background: '#ef4444',
                                    color: 'white',
                                    fontSize: '0.6875rem',
                                    fontWeight: 700,
                                    padding: '0.125rem 0.5rem',
                                    borderRadius: '10px',
                                }}>
                                    {unreadCount}
                                </span>
                            )}
                        </NavLink>
                    ))}
                    <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '0.75rem 0' }} />
                    <button
                        className="sidebar-link"
                        onClick={handleLogout}
                        title={collapsed ? 'Logout' : undefined}
                        style={{ border: 'none', background: 'none', width: '100%', cursor: 'pointer', textAlign: 'left', font: 'inherit' }}
                    >
                        <LogOut />
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className={`main-content ${collapsed ? 'collapsed' : ''}`}>
                {/* Top Navbar */}
                <header className="top-navbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {/* Mobile hamburger button */}
                        <button
                            className="mobile-menu-btn"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            aria-label="Toggle sidebar"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                            Portal Warga
                        </h2>
                    </div>
                    <div className="top-navbar-user">
                        <button
                            onClick={toggleTheme}
                            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                            style={{
                                width: 36, height: 36, borderRadius: 10,
                                border: '1.5px solid var(--border)',
                                background: 'transparent',
                                color: 'var(--text-secondary)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                        {/* Avatar / Foto Profil */}
                        <div className="top-navbar-avatar" style={{ background: user?.photo_url ? 'transparent' : 'linear-gradient(135deg, #0ea5e9, #38bdf8)', overflow: 'hidden', padding: 0 }}>
                            {user?.photo_url ? (
                                <img
                                    src={user.photo_url}
                                    alt={user.nama || user.nama_ktp}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                                />
                            ) : (
                                <span>{(user?.nama || user?.nama_ktp)?.charAt(0)?.toUpperCase()}</span>
                            )}
                        </div>

                        {/* Nama & Role */}
                        <div>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{user?.nama || user?.nama_ktp}</div>
                            <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>Warga</div>
                        </div>
                    </div>
                </header>

                <div className="page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default WargaLayout;
