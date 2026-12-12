import React, { createContext, useContext, useState } from 'react';
import type { AdminRole, AdminUser } from '../admin/types/admin';
import { useCms } from './CmsContext';
import { hasPermission, type AdminPermission } from '../admin/utils/permissions';

interface AdminAuthContextValue {
  currentUser: AdminUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsRole: (role: AdminRole) => void;
  logout: () => void;
  can: (permission: AdminPermission) => boolean;
}

const AUTH_SESSION_KEY = 'encripted_admin_session_v1';

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, recordActivity } = useCms();

  const [currentUser, setCurrentUser] = useState<AdminUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (raw) {
        return JSON.parse(raw) as AdminUser;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  });

  const persistUser = (user: AdminUser | null) => {
    setCurrentUser(user);
    try {
      if (user) {
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const login = (email: string, password: string): { ok: boolean; error?: string } => {
    const normalized = email.trim().toLowerCase();
    if (password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    const found = state.adminUsers.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      return {
        ok: false,
        error: 'No admin account matches that email. Use one of the demo role credentials below.',
      };
    }
    if (found.status !== 'Active') {
      return { ok: false, error: 'This administrator account is currently suspended.' };
    }
    const updated: AdminUser = {
      ...found,
      lastLogin: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    persistUser(updated);
    recordActivity(updated.name, updated.role, 'Signed into admin portal', 'Session');
    return { ok: true };
  };

  const loginAsRole = (role: AdminRole) => {
    const match = state.adminUsers.find((u) => u.role === role) ?? state.adminUsers[0];
    const updated: AdminUser = {
      ...match,
      lastLogin: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    persistUser(updated);
    recordActivity(updated.name, updated.role, 'Signed into admin portal', 'Session');
  };

  const logout = () => {
    if (currentUser) {
      recordActivity(currentUser.name, currentUser.role, 'Signed out', 'Session');
    }
    persistUser(null);
  };

  const can = (permission: AdminPermission) => hasPermission(currentUser?.role, permission);

  return (
    <AdminAuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        login,
        loginAsRole,
        logout,
        can,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
