import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('tm_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tm_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('tm_token')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('tm_token');
    localStorage.removeItem('tm_user');
    setToken(null);
    setUser(null);
  }, []);

  const saveSession = useCallback((nextUser, nextToken) => {
    localStorage.setItem('tm_token', nextToken);
    localStorage.setItem('tm_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    let active = true;

    const validateStoredSession = async () => {
      const storedToken = localStorage.getItem('tm_token');
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await authAPI.getProfile();
        if (active && res.data?.success) {
          const profile = res.data.data;
          localStorage.setItem('tm_user', JSON.stringify(profile));
          setUser(profile);
          setToken(storedToken);
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    };

    validateStoredSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener('tm:unauthorized', onUnauthorized);
    return () => window.removeEventListener('tm:unauthorized', onUnauthorized);
  }, [clearSession]);

  const register = async (payload) => {
    const res = await authAPI.register(payload);
    const { user: createdUser, token: issuedToken } = res.data.data;
    saveSession(createdUser, issuedToken);
    return createdUser;
  };

  const login = async (payload) => {
    const res = await authAPI.login(payload);
    const { user: loggedInUser, token: issuedToken } = res.data.data;
    saveSession(loggedInUser, issuedToken);
    return loggedInUser;
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const deleteAccount = useCallback(async () => {
    await authAPI.deleteProfile();
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        register,
        login,
        logout,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
};
