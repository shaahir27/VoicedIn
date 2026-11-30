import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, UNAUTHORIZED_EVENT } from '../utils/api';
import { clearAuthToken, getAuthToken, setAuthToken } from '../utils/authToken';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [isLoading, setIsLoading] = useState(() => Boolean(getAuthToken()));

  const resolveIsDemo = (account) => {
    const status = account?.plan || account?.subscriptionStatus || account?.subscription_status || '';
    return status === 'demo' || status.includes('demo');
  };

  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setIsDemo(false);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return undefined;

    let isMounted = true;
    api.get('/users/me')
      .then(data => {
        if (!isMounted) return;
        setUser(data.user);
        setIsDemo(resolveIsDemo(data.user));
      })
      .catch(() => {
        clearAuthToken();
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const refreshUser = async () => {
    const data = await api.get('/users/me');
    setUser(data.user);
    setIsDemo(resolveIsDemo(data.user));
    return data.user;
  };

  const login = async (email, password, remember = true) => {
    const data = await api.post('/auth/login', { email, password });
    setAuthToken(data.token, remember);
    setUser(data.user);
    setIsDemo(resolveIsDemo(data.user));
  };

  const loginDemo = async () => {
    const data = await api.post('/auth/login', { email: 'alex@freelance.io', password: 'demo123' });
    setAuthToken(data.token, true);
    setUser(data.user);
    setIsDemo(true);
  };

  const signup = async (name, email, password) => {
    const data = await api.post('/auth/signup', { name, email, password });
    setAuthToken(data.token, true);
    setUser(data.user);
    setIsDemo(resolveIsDemo(data.user));
  };

  const loginWithGoogle = async (idToken, remember = true) => {
    const data = await api.post('/auth/google', { idToken });
    setAuthToken(data.token, remember);
    setUser(data.user);
    setIsDemo(resolveIsDemo(data.user));
  };

  const forgotPassword = async (email) => {
    await api.post('/auth/forgot-password', { email });
  };

  return (
    <AuthContext.Provider value={{ user, isDemo, isLoading, login, loginDemo, loginWithGoogle, forgotPassword, signup, logout, refreshUser, isAuthenticated: !!user }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
