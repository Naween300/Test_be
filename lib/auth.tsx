'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient, User, AuthResponse } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  updateUser: (userData: User) => void;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  company_id?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const isAuthenticated = !!user;

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check for existing session on mount - only run on client
  useEffect(() => {
    if (!mounted) return;
    
    const checkAuth = async () => {
      try {
        const token = apiClient.getAuthToken();
        if (token) {
          const currentUser = await apiClient.getCurrentUser();
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        // Clear invalid token
        apiClient.setAuthToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [mounted]);

  const login = async (email: string, password: string): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      const response = await apiClient.login({ email, password });
      
      // The API client automatically stores the token if provided
      // Now fetch the current user to get complete user data
      try {
        const currentUser = await apiClient.getCurrentUser();
        setUser(currentUser);
      } catch (userError) {
        // If we can't fetch user immediately, use the user from login response
        console.warn('Failed to fetch user after login:', userError);
        if (response.user) {
          setUser(response.user);
        }
      }
      
      return response;
    } catch (error) {
      // Clear any stored token on login failure
      apiClient.setAuthToken(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      const response = await apiClient.register(data);
      
      // The API client automatically stores the token if provided
      // Set the user from the response or fetch current user
      if (response.user) {
        setUser(response.user);
      } else {
        try {
          const currentUser = await apiClient.getCurrentUser();
          setUser(currentUser);
        } catch (userError) {
          console.warn('Failed to fetch user after registration:', userError);
        }
      }
      
      return response;
    } catch (error) {
      // Clear any stored token on registration failure
      apiClient.setAuthToken(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await apiClient.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      apiClient.setAuthToken(null);
      setUser(null);
    }
  };

  const updateUser = (userData: User) => {
    setUser(userData);
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const currentUser = await apiClient.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // If refresh fails, user might be logged out
      setUser(null);
      apiClient.setAuthToken(null);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Hook for requiring authentication
export function useRequireAuth() {
  const { user, isLoading } = useAuth();
  
  useEffect(() => {
    if (!isLoading && !user) {
      // Redirect to login or handle unauthorized access
      window.location.href = '/auth/login';
    }
  }, [user, isLoading]);

  return { user, isLoading };
}
