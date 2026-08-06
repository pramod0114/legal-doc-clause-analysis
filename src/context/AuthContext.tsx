import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { getCurrentUserApi, loginApi, registerApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  quickDemoLogin: (role: 'ADMIN' | 'USER') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('lexi_clause_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const u = await getCurrentUserApi();
        setUser(u);
      } catch (err) {
        localStorage.removeItem('lexi_clause_token');
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const login = async (email: string, pass: string) => {
    const res = await loginApi(email, pass);
    localStorage.setItem('lexi_clause_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (name: string, email: string, pass: string) => {
    const res = await registerApi(name, email, pass);
    localStorage.setItem('lexi_clause_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const quickDemoLogin = async (role: 'ADMIN' | 'USER') => {
    if (role === 'ADMIN') {
      await login('admin@lexiclause.ai', 'Admin123!');
    } else {
      await login('user@lexiclause.ai', 'User123!');
    }
  };

  const logout = () => {
    localStorage.removeItem('lexi_clause_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, quickDemoLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
