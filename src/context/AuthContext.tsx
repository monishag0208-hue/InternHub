
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';
import {
  loginUser,
  registerUser,
  saveSession,
  loadSession,
  clearSession,
  isOnboarded,
  setOnboarded,
} from '../services/authService';

type AuthState = {
  user: User | null;
  loading: boolean;
  onboarded: boolean;
  finishOnboarding: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboarded, setOnboardedState] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const onboardedStatus = await isOnboarded();
        const savedUser = await loadSession();

        setOnboardedState(onboardedStatus);
        setUser(savedUser);
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const finishOnboarding = async () => {
    await setOnboarded();
    setOnboardedState(true);
  };

  const login = async (email: string, password: string) => {
    const u = await loginUser(email, password);
    await saveSession(u);
    setUser(u);
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserRole
  ) => {
    const u = await registerUser(name, email, password, role);
    await saveSession(u);
    setUser(u);
  };

  const logout = async () => {
    await clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        onboarded,
        finishOnboarding,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
}
