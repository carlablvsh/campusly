import React, { createContext, useContext, useState, useEffect } from 'react';

// API base URL can be overridden for a deployed backend
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

interface User {
  id: string;
  username: string;
  email: string;
  avatar_url?: string | null;
  hasGeminiKey?: boolean;
}

interface AuthResult {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: User | null;
  sessionId: string;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (username: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  clearError: () => void;
  updateUser: (newUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => localStorage.getItem('campusly_session') || '');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Restore session on app load
  useEffect(() => {
    const restoreSession = async () => {
      const storedSessionId = localStorage.getItem('campusly_session');
      const storedUser = localStorage.getItem('campusly_user');

      if (storedSessionId && storedUser) {
        setSessionId(storedSessionId);
        setUser(JSON.parse(storedUser));
        
        // Verify the lightweight session ID with the backend
        try {
          const res = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              'X-User-ID': storedSessionId
            }
          });
          
          if (!res.ok) {
            // Session is invalid
            logout();
          } else {
            const data = await res.json();
            setUser(data.user);
            localStorage.setItem('campusly_user', JSON.stringify(data.user));
          }
        } catch (err) {
          console.error('Failed to verify session, using offline backup:', err);
          // Keep offline state as backup in case backend is temporarily down
        }
      }
      setLoading(false);
    };

    restoreSession();
  }, []);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid login details.');
        return { success: false, message: data.error };
      }

      const sessionId = data.user.id;
      setSessionId(sessionId);
      setUser(data.user);
      localStorage.setItem('campusly_session', sessionId);
      localStorage.setItem('campusly_user', JSON.stringify(data.user));
      return { success: true };
    } catch (err) {
      console.error('Login request error:', err);
      setError('Cannot connect to authentication server.');
      return { success: false, message: 'Cannot connect to authentication server.' };
    }
  };

  const register = async (username: string, email: string, password: string): Promise<AuthResult> => {
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create student account.');
        return { success: false, message: data.error };
      }

      if (data.user) {
        const sessionId = data.user.id;
        setSessionId(sessionId);
        setUser(data.user);
        localStorage.setItem('campusly_session', sessionId);
        localStorage.setItem('campusly_user', JSON.stringify(data.user));
      }
      return { success: true, message: data.message };
    } catch (err) {
      console.error('Registration request error:', err);
      setError('Cannot connect to authentication server.');
      return { success: false, message: 'Cannot connect to authentication server.' };
    }
  };

  const logout = () => {
    setUser(null);
    setSessionId('');
    localStorage.removeItem('campusly_session');
    localStorage.removeItem('campusly_user');
  };

  const clearError = () => setError(null);

  const updateUser = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('campusly_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, sessionId, loading, error, login, register, logout, clearError, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
