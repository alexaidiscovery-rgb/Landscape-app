import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  company: string;
};

export type AuthContextValue = {
  user: AuthUser | null;
  isSigningIn: boolean;
  signIn: (email: string, companyCode: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const signIn = useCallback(async (email: string, companyCode: string) => {
    setIsSigningIn(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setUser({
      id: 'estimator-001',
      name: 'Pilot Estimator',
      email,
      company: companyCode || 'Evergreen Outdoor',
    });
    setIsSigningIn(false);
  }, []);

  const signOut = useCallback(() => setUser(null), []);

  return (
    <AuthContext.Provider value={{ user, isSigningIn, signIn, signOut }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return ctx;
};
