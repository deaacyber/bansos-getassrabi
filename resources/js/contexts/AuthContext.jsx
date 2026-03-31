import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = useCallback(async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const response = await api.get('/user');
            setUser(response.data.user);
        } catch (error) {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_user');
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    // Sync user data across browser tabs via localStorage events
    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === 'auth_user' && e.newValue) {
                try {
                    setUser(JSON.parse(e.newValue));
                } catch { /* ignore */ }
            } else if (e.key === 'auth_token' && !e.newValue) {
                setUser(null);
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const login = async (email, password) => {
        const response = await api.post('/login', { email, password });
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
        setUser(response.data.user);
        return response.data;
    };

    const register = async (data) => {
        const response = await api.post('/register', data);
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
        setUser(response.data.user);
        return response.data;
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } catch (error) {
            // Ignore errors on logout
        }
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        setUser(null);
    };

    const updateUser = (data) => {
        setUser((prev) => prev ? { ...prev, ...data } : prev);
        // Also update localStorage
        const stored = localStorage.getItem('auth_user');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                localStorage.setItem('auth_user', JSON.stringify({ ...parsed, ...data }));
            } catch { /* ignore */ }
        }
    };

    // Re-fetch user data from API (useful after photo upload to get server-generated URLs)
    const refreshUser = useCallback(async () => {
        try {
            const response = await api.get('/user');
            const freshUser = response.data.user;
            setUser(freshUser);
            localStorage.setItem('auth_user', JSON.stringify(freshUser));
        } catch { /* ignore */ }
    }, []);

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        refreshUser,
        isAdmin: user?.role === 'admin',
        isWarga: user?.role === 'warga',
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
