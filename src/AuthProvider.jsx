import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearSession, loadSession, saveSession } from './auth.js';
import { findUserByIdentifier, getUserById, loadData } from './storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());
  const [user, setUser] = useState(() => {
    if (!session?.userId) return null;
    const data = loadData();
    return getUserById(data, session.userId);
  });

  useEffect(() => {
    if (!session) {
      setUser(null);
      return;
    }
    const data = loadData();
    const nextUser = getUserById(data, session.userId);
    setUser(nextUser);
  }, [session]);

  const value = useMemo(() => {
    function login({ role, identifier, password }) {
      const data = loadData();
      const found = findUserByIdentifier(data, role, identifier);
      if (!found) return { ok: false, error: 'Invalid credentials' };
      if (found.password !== password) return { ok: false, error: 'Invalid credentials' };

      const nextSession = { userId: found.id, role: found.role };
      saveSession(nextSession);
      setSession(nextSession);
      setUser(found);
      return { ok: true };
    }

    function logout() {
      clearSession();
      setSession(null);
      setUser(null);
    }

    return {
      session,
      user,
      login,
      logout,
      isAuthenticated: Boolean(session && user),
      role: session?.role || null
    };
  }, [session, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

