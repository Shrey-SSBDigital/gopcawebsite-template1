import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { getAuthToken, setAuthToken, clearAuthToken } from '../services/apiClient';

const AuthContext = createContext(null);
const OFFICER_KEY = 'gopca_officer_session';

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const token = getAuthToken();
      const saved = localStorage.getItem(OFFICER_KEY);
      if (token && saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  // Verify existing JWT token with backend on initial load
  useEffect(() => {
    if (!getAuthToken()) return;
    let isMounted = true;

    api
      .verifySession()
      .then((res) => {
        if (!isMounted) return;
        if (res?.success && res?.officer) {
          setCurrentUser(res.officer);
          localStorage.setItem(OFFICER_KEY, JSON.stringify(res.officer));
        } else {
          clearAuthToken();
          localStorage.removeItem(OFFICER_KEY);
          setCurrentUser(null);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        clearAuthToken();
        localStorage.removeItem(OFFICER_KEY);
        setCurrentUser(null);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const loginAdmin = async (userId, password) => {
    try {
      const res = await api.login(userId, password);
      if (res.success && res.officer && res.token) {
        setAuthToken(res.token);
        setCurrentUser(res.officer);
        localStorage.setItem(OFFICER_KEY, JSON.stringify(res.officer));
        return { success: true };
      }
      return { success: false, message: res?.message || 'Authentication failed.' };
    } catch (e) {
      return { success: false, message: e.message || 'Invalid User ID or password.' };
    }
  };

  const logoutAdmin = () => {
    api.logout().catch(() => {});
    clearAuthToken();
    localStorage.removeItem(OFFICER_KEY);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, loginAdmin, logoutAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
