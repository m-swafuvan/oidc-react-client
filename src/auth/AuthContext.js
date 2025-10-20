// src/auth/AuthContext.js
import React, { createContext, useState, useEffect, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
import api, { attachInterceptors } from '../api/axios';
import { 
  login as oidcLogin, 
  handleRedirect, 
  logout as oidcLogout, 
  getUser,
  removeUser 
} from './AuthService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const isProcessingCallback = useRef(false);
  const hasInitialized = useRef(false);

  // Helper: Safely decode JWT token
  const safeDecodeToken = (token) => {
    if (!token) return null;
    
    try {
      const decoded = jwtDecode(token);
      // Validate token hasn't expired
      if (decoded.exp && decoded.exp * 1000 > Date.now()) {
        return decoded;
      }
      console.log('Token has expired');
      return null;
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  };

  // Helper: Clear all authentication data
  const clearAuthData = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.clear();
    sessionStorage.clear();
  };

  // Helper: Store tokens and user data
  const storeAuthData = (token, refresh, oidcUser = null) => {
    setAccessToken(token);
    setRefreshToken(refresh);
    
    localStorage.setItem('access_token', token);
    if (refresh) {
      localStorage.setItem('refresh_token', refresh);
    }

    // Try to decode token first
    const decoded = safeDecodeToken(token);
    
    if (decoded) {
      setUser(decoded);
      console.log('User set from decoded token:', decoded);
    } else if (oidcUser?.profile) {
      // Fallback to OIDC user profile if token can't be decoded
      const fallbackUser = {
        sub: oidcUser.profile.sub,
        email: oidcUser.profile.email,
        name: oidcUser.profile.name,
        preferred_username: oidcUser.profile.preferred_username,
        exp: oidcUser.expires_at
      };
      setUser(fallbackUser);
      console.log('User set from OIDC profile:', fallbackUser);
    } else {
      console.error('Unable to set user - no valid token or profile');
    }
  };

  const logout = async () => {
  try {
    // Step 1: Make sure we have a user (id_token)
    const user = await getUser();
    if (!user) {
      console.warn('No user found, clearing local state');
      clearAuthData();
      return;
    }
    console.warn('User found');
    // Step 2: Trigger OIDC logout
    // This automatically includes id_token_hint and post_logout_redirect_uri
    await oidcLogout();

    // Step 3: OPTIONAL - clear local storage AFTER redirect
    // clearAuthData(); // can run after app reload
  } catch (error) {
    console.error('Logout error:', error);
    clearAuthData();
  }
};


  // Get current tokens
  const getTokens = () => ({ accessToken, refreshToken });

  // Refresh tokens using refresh_token grant
  const refreshTokens = async () => {
    if (!refreshToken) {
      console.error("No refresh token available");
      throw new Error('No refresh token');
    }

    try {
      console.log("Refreshing tokens...");
      
      const res = await api.post('/connect/token', 
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: 'rawdah-erp-react'
        }), 
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      const newAccessToken = res.data.access_token;
      const newRefreshToken = res.data.refresh_token || refreshToken;

      // Store new tokens
      storeAuthData(newAccessToken, newRefreshToken);

      console.log("Tokens refreshed successfully");
      return newAccessToken;
    } catch (err) {
      console.error('Token refresh failed:', err);
      await logout();
      throw err;
    }
  };

  // Login using OIDC redirect
  const login = async () => {
    try {
      await oidcLogin();
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  // Handle OIDC redirect callback
  const handleOidcRedirect = async () => {
    // Prevent double processing
    if (isProcessingCallback.current) {
      console.log('Already processing callback, skipping...');
      return;
    }

    isProcessingCallback.current = true;

    try {
      console.log("Processing OIDC callback...");
      
      const oidcUser = await handleRedirect();
      
      if (!oidcUser?.access_token) {
        throw new Error("No access token returned from callback");
      }

      console.log("Callback successful, storing tokens...");
      storeAuthData(oidcUser.access_token, oidcUser.refresh_token, oidcUser);
      console.log("Authentication complete");
      
    } catch (error) {
      console.error('OIDC callback error:', error);
      
      // Handle "already processed" scenario
      if (error.message?.includes('No state') || 
          error.message?.includes('No matching state')) {
        console.log('Callback already processed, checking for existing session...');
        
        const token = localStorage.getItem('access_token');
        const refresh = localStorage.getItem('refresh_token');
        
        if (token) {
          const decoded = safeDecodeToken(token);
          if (decoded) {
            setAccessToken(token);
            setRefreshToken(refresh);
            setUser(decoded);
            console.log('Existing session restored from localStorage');
            return;
          }
        }
      }
      
      // If we couldn't recover, clear everything
      console.log('Unable to recover session, clearing auth data');
      await logout();
      
    } finally {
      isProcessingCallback.current = false;
    }
  };

  // Load existing session from storage
  const loadExistingSession = async () => {
    console.log('Checking for existing session...');
    
    // First, try OIDC client storage
    const existingUser = await getUser();
    
    if (existingUser && !existingUser.expired) {
      console.log('Valid OIDC session found');
      const decoded = safeDecodeToken(existingUser.access_token);
      
      if (decoded) {
        setAccessToken(existingUser.access_token);
        setRefreshToken(existingUser.refresh_token);
        setUser(decoded);
        return true;
      }
    }
    
    // Fallback to localStorage
    const token = localStorage.getItem('access_token');
    const refresh = localStorage.getItem('refresh_token');
    
    if (token) {
      const decoded = safeDecodeToken(token);
      
      if (decoded) {
        console.log('Valid session found in localStorage');
        setAccessToken(token);
        setRefreshToken(refresh);
        setUser(decoded);
        return true;
      } else {
        console.log('Token in localStorage is invalid or expired');
        localStorage.clear();
      }
    }
    
    console.log('No valid session found');
    return false;
  };

  // Initialize authentication - RUNS ONLY ONCE
  useEffect(() => {
    if (hasInitialized.current) {
      console.log("Already initialized, skipping...");
      return;
    }
    
    hasInitialized.current = true;

    const init = async () => {
      try {
        console.log("Initializing authentication...");
        
        // Check if we're on the callback URL
        const isCallback = window.location.pathname === '/callback' || 
                          window.location.search.includes('code=') ||
                          window.location.search.includes('state=');

        if (isCallback) {
          console.log('OAuth callback detected');
          await handleOidcRedirect();
          window.history.replaceState({}, document.title, '/');
        } else {
          await loadExistingSession();
        }
        
      } catch (error) {
        console.error('Authentication initialization failed:', error);
        clearAuthData();
      } finally {
        setIsLoading(false);
        console.log('Authentication initialization complete');
      }
    };

    init();
  }, []);

  // Attach axios interceptors after loading completes
  useEffect(() => {
    if (!isLoading) {
      console.log("Attaching axios interceptors");
      const cleanup = attachInterceptors(getTokens, refreshTokens, logout);
      
      // Return cleanup function if attachInterceptors provides one
      return cleanup;
    }
  }, [isLoading, accessToken, refreshToken]);

  // Calculate authentication status
  const isAuthenticated = !!accessToken && !!user && (!user.exp || Date.now() < user.exp * 1000);

  // Loading state
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        <div>Loading authentication...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated,
      accessToken,
      refreshToken,
      refreshTokens // Expose for manual token refresh if needed
    }}>
      {children}
    </AuthContext.Provider>
  );
};