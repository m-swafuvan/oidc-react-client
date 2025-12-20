// src/auth/AuthContext.js
import React, { createContext, useState, useEffect, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
import api, { attachInterceptors } from '../api/axios';
import { 
  login as oidcLogin, 
  handleRedirect, 
  logout as oidcLogout, 
  getUser,
  removeUser,
  handleLogoutRedirect
} from './AuthService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const isProcessingCallback = useRef(false);
  const hasInitialized = useRef(false);

  const safeDecodeToken = (token) => {
    if (!token) return null;
    try {
      const decoded = jwtDecode(token);
      if (decoded.exp && decoded.exp * 1000 > Date.now()) return decoded;
      return null;
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  };

  const clearAuthData = async () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    await removeUser(); // clear oidc storage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  };

  const storeAuthData = (oidcUser) => {
    if (!oidcUser) return;

    setAccessToken(oidcUser.access_token);
    setRefreshToken(oidcUser.refresh_token);

    const decoded = safeDecodeToken(oidcUser.access_token);
    if (decoded) setUser(decoded);
    else if (oidcUser.profile) {
      const fallbackUser = {
        sub: oidcUser.profile.sub,
        email: oidcUser.profile.email,
        name: oidcUser.profile.name,
        preferred_username: oidcUser.profile.preferred_username,
        exp: oidcUser.expires_at
      };
      setUser(fallbackUser);
    }

    // optional legacy storage, but not authoritative
    localStorage.setItem('access_token', oidcUser.access_token);
    if (oidcUser.refresh_token) localStorage.setItem('refresh_token', oidcUser.refresh_token);
  };

  const login = async () => {
    await oidcLogin();
  };

  const logout = async () => {
    try {
      const currentUser = await getUser();
      if (!currentUser) {
        await clearAuthData();
        return;
      }
      await oidcLogout();
    } catch (error) {
      console.error('Logout error:', error);
      await clearAuthData();
    }
  };

  const getTokens = () => ({ accessToken, refreshToken });

  const refreshTokens = async () => {
    const oidcUser = await getUser();
    if (!oidcUser || oidcUser.expired) {
      await logout();
      throw new Error('Session expired');
    }
    storeAuthData(oidcUser);
    return oidcUser.access_token;
  };

  const handleOidcRedirect = async () => {
    if (isProcessingCallback.current) return;
    isProcessingCallback.current = true;
    try {
      const oidcUser = await handleRedirect();
      if (!oidcUser?.access_token) throw new Error('No access token returned from callback');
      storeAuthData(oidcUser);
    } catch (error) {
      console.error('OIDC callback error:', error);
      await logout();
    } finally {
      isProcessingCallback.current = false;
    }
  };

  const handleOidcLogoutCallback = async () => {
    try {
      await handleLogoutRedirect();
    } finally {
      await clearAuthData();
      window.location.replace('/login');
    }
  };

  const loadExistingSession = async () => {
    const existingUser = await getUser();
    if (existingUser && !existingUser.expired) {
      storeAuthData(existingUser);
      return true;
    }
    const token = localStorage.getItem('access_token');
    const refresh = localStorage.getItem('refresh_token');
    if (token) {
      const decoded = safeDecodeToken(token);
      if (decoded) {
        setAccessToken(token);
        setRefreshToken(refresh);
        setUser(decoded);
        return true;
      } else {
        localStorage.clear();
      }
    }
    return false;
  };

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const init = async () => {
      try {
        const path = window.location.pathname;
        if (path === '/callback') {
          await handleOidcRedirect();
          window.history.replaceState({}, document.title, '/');
        } else if (path === '/signout-callback') {
          await handleOidcLogoutCallback();
        } else {
          await loadExistingSession();
        }
      } catch (error) {
        console.error('Auth init failed:', error);
        await clearAuthData();
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  useEffect(() => {
    if (!isLoading) return attachInterceptors(getTokens, refreshTokens, logout);
  }, [isLoading, accessToken, refreshToken]);

  const isAuthenticated =
    !!accessToken && !!user && (!user.exp || Date.now() < user.exp * 1000);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 18, color: '#666' }}>
        <div>Loading authentication...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, accessToken, refreshToken, refreshTokens }}>
      {children}
    </AuthContext.Provider>
  );
};
