import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from './api/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem('user');
    return cached ? JSON.parse(cached) : null;
  });
  
  const [session, setSession] = useState(() => {
    return localStorage.getItem('token') ? { role: user?.role } : null;
  });

  const login = async ({ role, identifier, password }) => {
    try {
      // Role doesn't need to be strictly checked client-side initially since API handles it,
      // but if we want to add constraints we could. Let backend decide.
      const response = await authService.login({
        email: identifier,
        password
      });
      // Backend wraps the AuthResponse in a ResponseDto which has its own 'data' property
      const data = response.data || response; // AuthResponse
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      setSession({ role: data.role });
      
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.response?.data?.message || 'Invalid credentials' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setSession(null);
    setUser(null);
  };

  const value = {
    session,
    user,
    login,
    logout,
    isAuthenticated: Boolean(session && user),
    role: session?.role || null
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
