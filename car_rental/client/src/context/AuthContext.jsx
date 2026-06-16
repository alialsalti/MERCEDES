import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth-context';
const TOKEN_KEY = 'mb-token';

/** Simple JWT payload decoder (no verification - that's the server's job). */
const decodeToken = (token) => {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    return storedToken ? decodeToken(storedToken) : null;
  });

  const login = useCallback((accessToken) => {
    if (!accessToken) return;

    const decodedUser = decodeToken(accessToken);
    if (!decodedUser) {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      return;
    }

    localStorage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);
    setUser(decodedUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token || !user?.exp) return undefined;

    const expiresIn = user.exp * 1000 - Date.now();
    if (expiresIn <= 0) {
      const timer = window.setTimeout(logout, 0);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(logout, expiresIn);
    return () => window.clearTimeout(timer);
  }, [token, user, logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isDealer: user?.role === 'dealer',
      isCustomer: user?.role === 'customer',
      login,
      logout,
    }),
    [token, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
