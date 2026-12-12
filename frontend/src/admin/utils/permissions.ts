import type { AdminRole } from '../types/admin';

export type AdminPermission =
  | 'dashboard:view'
  | 'products:manage'
  | 'categories:manage'
  | 'collections:manage'
  | 'inventory:manage'
  | 'orders:manage'
  | 'customers:view'
  | 'customers:pii'
  | 'discounts:manage'
  | 'homepage:manage'
  | 'theme:manage'
  | 'banners:manage'
  | 'navigation:manage'
  | 'pages:manage'
  | 'media:manage'
  | 'analytics:view'
  | 'reviews:manage'
  | 'newsletter:manage'
  | 'settings:manage'
  | 'users:manage';

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: [
    'dashboard:view',
    'products:manage',
    'categories:manage',
    'collections:manage',
    'inventory:manage',
    'orders:manage',
    'customers:view',
    'customers:pii',
    'discounts:manage',
    'homepage:manage',
    'theme:manage',
    'banners:manage',
    'navigation:manage',
    'pages:manage',
    'media:manage',
    'analytics:view',
    'reviews:manage',
    'newsletter:manage',
    'settings:manage',
    'users:manage',
  ],
  ADMIN: [
    'dashboard:view',
    'products:manage',
    'categories:manage',
    'collections:manage',
    'inventory:manage',
    'orders:manage',
    'customers:view',
    'customers:pii',
    'discounts:manage',
    'homepage:manage',
    'theme:manage',
    'banners:manage',
    'navigation:manage',
    'pages:manage',
    'media:manage',
    'analytics:view',
    'reviews:manage',
    'newsletter:manage',
    'settings:manage',
  ],
  CONTENT_MANAGER: [
    'dashboard:view',
    'products:manage',
    'categories:manage',
    'collections:manage',
    'homepage:manage',
    'theme:manage',
    'banners:manage',
    'navigation:manage',
    'pages:manage',
    'media:manage',
    'reviews:manage',
    'newsletter:manage',
  ],
  INVENTORY_MANAGER: [
    'dashboard:view',
    'products:manage',
    'inventory:manage',
    'orders:manage',
    'customers:view',
    'analytics:view',
  ],
};

export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  CONTENT_MANAGER: 'Content Manager',
  INVENTORY_MANAGER: 'Inventory Manager',
};

export function hasPermission(role: AdminRole | undefined, permission: AdminPermission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function maskEmail(email: string, allowPii: boolean): string {
  if (allowPii) return email;
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  return `${local.slice(0, 2)}***@${domain}`;
}

export function maskPhone(phone: string, allowPii: boolean): string {
  if (allowPii) return phone;
  return `${phone.slice(0, 4)} ••••• ${phone.slice(-2)}`;
}
