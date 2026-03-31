import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import WargaLayout from './components/WargaLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import ManajemenBansos from './pages/admin/ManajemenBansos';
import ManajemenKriteria from './pages/admin/ManajemenKriteria';
import VerifikasiPengajuan from './pages/admin/VerifikasiPengajuan';
import AdminPenyaluran from './pages/admin/Penyaluran';
import DataWarga from './pages/admin/DataWarga';

// Warga Pages
import WargaDashboard from './pages/warga/Dashboard';

// Shared Pages
import Profile from './pages/Profile';
import PengajuanForm from './pages/warga/PengajuanForm';
import StatusPengajuan from './pages/warga/StatusPengajuan';
import Notifikasi from './pages/warga/Notifikasi';

// ============================================
// QueryClient Configuration
// ============================================
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000, // 5 minutes
        },
    },
});

// ============================================
// Error Boundary (prevents blank white screen)
// ============================================
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('React Error Boundary caught:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f8fafc',
                    padding: '2rem',
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '2.5rem',
                        maxWidth: '480px',
                        width: '100%',
                        textAlign: 'center',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                        border: '1px solid #e2e8f0',
                    }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: 16,
                            background: 'linear-gradient(135deg, #ef4444, #f87171)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 1rem', color: 'white', fontSize: '1.5rem',
                        }}>!</div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Terjadi Kesalahan</h2>
                        <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                            {this.state.error?.message || 'Terjadi kesalahan yang tidak terduga.'}
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            style={{
                                background: 'linear-gradient(135deg, #4f46e5, #0ea5e9)',
                                color: 'white',
                                border: 'none',
                                padding: '0.75rem 2rem',
                                borderRadius: '10px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                            }}
                        >Muat Ulang Halaman</button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function App() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin' : '/warga'} />} />
            <Route path="/register" element={!user ? <Register /> : <Navigate to={user.role === 'admin' ? '/admin' : '/warga'} />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="bansos" element={<ManajemenBansos />} />
                <Route path="kriteria" element={<ManajemenKriteria />} />
                <Route path="pengajuan" element={<VerifikasiPengajuan />} />
                <Route path="penyaluran" element={<AdminPenyaluran />} />
                <Route path="warga" element={<DataWarga />} />
                <Route path="profile" element={<Profile />} />
            </Route>

            {/* Warga Routes */}
            <Route path="/warga" element={<ProtectedRoute role="warga"><WargaLayout /></ProtectedRoute>}>
                <Route index element={<WargaDashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="pengajuan" element={<PengajuanForm />} />
                <Route path="status" element={<StatusPengajuan />} />
                <Route path="notifikasi" element={<Notifikasi />} />
            </Route>

            {/* Default Redirect */}
            <Route path="*" element={
                user
                    ? <Navigate to={user.role === 'admin' ? '/admin' : '/warga'} />
                    : <Navigate to="/login" />
            } />
        </Routes>
    );
}

// ============================================
// Mount React to the DOM
// ============================================
const container = document.getElementById('app');

// Prevent double-initialization during Vite HMR
if (!window.__REACT_ROOT__) {
    window.__REACT_ROOT__ = createRoot(container);
}

window.__REACT_ROOT__.render(
    <React.StrictMode>
        <BrowserRouter>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                    <AuthProvider>
                        <ErrorBoundary>
                            <App />
                        </ErrorBoundary>
                    </AuthProvider>
                </ThemeProvider>
            </QueryClientProvider>
        </BrowserRouter>
    </React.StrictMode>
);
