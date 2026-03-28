import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('ivee_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const saveAuth = (token, userData) => {
    localStorage.setItem('ivee_token', token);
    localStorage.setItem('ivee_user', JSON.stringify(userData));
    setUser(userData);
  };

  const register = async (name, email, password) => {
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      if (data.success) { saveAuth(data.token, data.user); return { success: true }; }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setError(msg); return { success: false, message: msg };
    } finally { setLoading(false); }
  };

  const login = async (email, password) => {
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.success) { saveAuth(data.token, data.user); return { success: true }; }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed.';
      setError(msg); return { success: false, message: msg };
    } finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem('ivee_token');
    localStorage.removeItem('ivee_user');
    setUser(null);
  };

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) {
        localStorage.setItem('ivee_user', JSON.stringify(data.user));
        setUser(data.user);
      }
    } catch (_) {}
  }, []);

  // Keep user in sync on mount
  useEffect(() => {
    if (localStorage.getItem('ivee_token')) refreshUser();
  }, [refreshUser]);

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, register, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};


