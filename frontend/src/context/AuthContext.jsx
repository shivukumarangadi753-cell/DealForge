import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setAuthToken, getAuthToken } from '../services/api';
import { dealforgeApi } from '../services/dealforgeApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => dealforgeApi.getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const token = getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.getMe();
        if (res.success && res.data?.user) {
          setUser(res.data.user);
        }
      } catch (e) {
        // Keep current stored user if offline
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (email, password, role = 'agency') => {
    try {
      const res = await api.login({ email, password });
      if (res.success && res.data?.token) {
        setAuthToken(res.data.token);
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (e) {
      // Fallback to dealforgeApi
    }

    const fallbackUser = await dealforgeApi.login(email, password, role);
    setUser(fallbackUser);
    return fallbackUser;
  };

  const register = async (payload) => {
    try {
      const res = await api.register(payload);
      if (res.success && res.data?.token) {
        setAuthToken(res.data.token);
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (e) {
      // Fallback
    }

    const fallbackUser = await dealforgeApi.register(payload);
    setUser(fallbackUser);
    return fallbackUser;
  };

  const logout = () => {
    setAuthToken(null);
    dealforgeApi.logout();
    setUser(null);
  };

  // One-click demo login helper
  const loginAsDemo = async (role = 'agency') => {
    try {
      const email = role === 'agency' ? 'agency@dealforge.io' : 'client@acmecorp.com';
      const user = await login(email, 'Password123!', role);
      return user;
    } catch (e) {
      const fallbackUser = await dealforgeApi.login(
        role === 'agency' ? 'aarav@apexsoftware.io' : 'sarah@fincorp.io',
        'Password123!',
        role
      );
      setUser(fallbackUser);
      return fallbackUser;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, loginAsDemo }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
