import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CUSTOMER_SESSION_STORAGE_KEY,
  customerAuthService,
  type AuthActionResult,
  type CustomerProfile,
  type CustomerSession,
  type ResetTokenStatus,
} from '../services/customerAuthService';

interface CustomerAuthContextValue {
  session: CustomerSession | null;
  user: CustomerProfile | null;
  isAuthenticated: boolean;
  signIn: (params: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => Promise<AuthActionResult<CustomerSession>>;
  registerAccount: (params: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult<CustomerSession>>;
  signInWithGoogle: () => Promise<AuthActionResult<CustomerSession>>;
  requestPasswordReset: (
    email: string,
  ) => Promise<AuthActionResult<{ email: string; previewToken: string; expiresInMinutes: number }>>;
  validateResetToken: (token: string | null | undefined) => {
    status: ResetTokenStatus;
    email?: string;
  };
  resetPassword: (params: {
    token: string;
    newPassword: string;
  }) => Promise<AuthActionResult<{ email: string }>>;
  updateSessionProfile: (updates: {
    firstName?: string;
    lastName?: string;
    email?: string;
  }) => void;
  signOut: () => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | undefined>(undefined);

export const CustomerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<CustomerSession | null>(() =>
    customerAuthService.loadSession(),
  );

  // Synchronize auth state across open browser tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CUSTOMER_SESSION_STORAGE_KEY || e.key === null) {
        setSession(customerAuthService.loadSession());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const signIn = useCallback(
    async (params: { email: string; password: string; rememberMe: boolean }) => {
      const res = await customerAuthService.signIn(params);
      if (res.ok && res.data) {
        setSession(res.data);
      }
      return res;
    },
    [],
  );

  const registerAccount = useCallback(
    async (params: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
    }) => {
      const res = await customerAuthService.register(params);
      if (res.ok && res.data) {
        setSession(res.data);
      }
      return res;
    },
    [],
  );

  const signInWithGoogle = useCallback(async () => {
    const res = await customerAuthService.signInWithGoogle();
    if (res.ok && res.data) {
      setSession(res.data);
    }
    return res;
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    return customerAuthService.requestPasswordReset(email);
  }, []);

  const validateResetToken = useCallback((token: string | null | undefined) => {
    return customerAuthService.validateResetToken(token);
  }, []);

  const resetPassword = useCallback(async (params: { token: string; newPassword: string }) => {
    return customerAuthService.resetPassword(params);
  }, []);

  const updateSessionProfile = useCallback(
    (updates: { firstName?: string; lastName?: string; email?: string }) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next = customerAuthService.updateProfileMetadata(prev.user.id, updates);
        return next ?? prev;
      });
    },
    [],
  );

  const signOut = useCallback(() => {
    customerAuthService.clearSession();
    setSession(null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isAuthenticated: Boolean(session),
        signIn,
        registerAccount,
        signInWithGoogle,
        requestPasswordReset,
        validateResetToken,
        resetPassword,
        updateSessionProfile,
        signOut,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error('useCustomerAuth must be used inside CustomerAuthProvider');
  }
  return ctx;
}
