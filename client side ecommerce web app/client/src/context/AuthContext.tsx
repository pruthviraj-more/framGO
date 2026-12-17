import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types/user';
import { authService } from '../services/authService';
import { LoginFormData, RegisterFormData } from '../utils/validation';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginFormData) => Promise<UserProfile>;
  loginWithDemo: () => Promise<UserProfile>;
  register: (data: RegisterFormData) => Promise<UserProfile>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<UserProfile>;
  updateSubscriptionCadence: (subId: string, cadence: 30 | 60 | 90) => Promise<void>;
  toggleSubscription: (subId: string, status: 'active' | 'paused' | 'cancelled') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const current = authService.getCurrentUser();
    setUser(current);
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginFormData): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const u = await authService.login(credentials);
      setUser(u);
      return u;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithDemo = async (): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const u = await authService.loginWithDemo();
      setUser(u);
      return u;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterFormData): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const u = await authService.register(data);
      setUser(u);
      return u;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    authService.logout();
    setUser(null);
  };

  const updateProfile = async (updates: Partial<UserProfile>): Promise<UserProfile> => {
    const updated = await authService.updateProfile(updates);
    setUser({ ...updated });
    return updated;
  };

  const updateSubscriptionCadence = async (subId: string, cadence: 30 | 60 | 90): Promise<void> => {
    await authService.updateSubscriptionCadence(subId, cadence);
    const updated = authService.getCurrentUser();
    if (updated) setUser({ ...updated });
  };

  const toggleSubscription = async (subId: string, status: 'active' | 'paused' | 'cancelled'): Promise<void> => {
    await authService.toggleSubscriptionStatus(subId, status);
    const updated = authService.getCurrentUser();
    if (updated) setUser({ ...updated });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        loginWithDemo,
        register,
        logout,
        updateProfile,
        updateSubscriptionCadence,
        toggleSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

