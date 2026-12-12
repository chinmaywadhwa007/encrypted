import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  CreditCard,
  Heart,
  LogOut,
  MapPin,
  Package,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useStore } from '../../context/StoreContext';

interface DropdownLinkItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number;
}

/**
 * Renders the single existing Navbar profile icon button:
 * - When logged out: opens the existing Sign In / Create Account modal.
 * - When logged in: opens a refined Private Client dropdown with direct
 *   navigation to every Account Dashboard section and Sign Out.
 */
export const NavbarAccountDropdown: React.FC = () => {
  const { user, isAuthenticated, signOut } = useCustomerAuth();
  const { openAccount, wishlistCount, showToast } = useStore();
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close dropdown on route navigation
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleProfileIconClick = () => {
    if (!isAuthenticated) {
      openAccount();
      return;
    }
    setOpen((prev) => !prev);
  };

  const handleSignOut = () => {
    setOpen(false);
    signOut();
    showToast('Signed out of your Private Client account');
    if (location.pathname.startsWith('/account')) {
      navigate('/', { replace: true });
    }
  };

  const menuItems: DropdownLinkItem[] = [
    { label: 'My Profile', to: '/account/profile', icon: User },
    { label: 'My Orders', to: '/account/orders', icon: Package },
    {
      label: 'My Wishlist',
      to: '/account/wishlist',
      icon: Heart,
      badge: wishlistCount > 0 ? wishlistCount : undefined,
    },
    { label: 'Address Book', to: '/account/addresses', icon: MapPin },
    { label: 'Payment Preferences', to: '/account/payments', icon: CreditCard },
    { label: 'Account Settings', to: '/account/settings', icon: SlidersHorizontal },
  ];

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0) || ''}`.toUpperCase()
    : '';

  return (
    <div ref={containerRef} className="relative hidden sm:inline-flex items-center">
      <button
        type="button"
        onClick={handleProfileIconClick}
        aria-label={isAuthenticated && user ? `Account menu for ${user.fullName}` : 'Sign in or account'}
        aria-haspopup={isAuthenticated ? 'menu' : 'dialog'}
        aria-expanded={isAuthenticated ? open : undefined}
        className="relative p-1.5 hover:opacity-60 transition-opacity cursor-pointer"
      >
        <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
        {isAuthenticated && (
          <span
            style={{
              backgroundColor: 'var(--color-accent)',
              borderColor: 'var(--color-nav-bg)',
            }}
            className="absolute bottom-1 right-1 w-2 h-2 rounded-full border"
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence>
        {open && isAuthenticated && user && (
          <motion.div
            role="menu"
            aria-label="Customer account navigation"
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-card)',
              boxShadow: '0 18px 44px rgba(17, 17, 17, 0.12)',
            }}
            className="absolute right-0 top-[calc(100%+12px)] w-[280px] border z-50 overflow-hidden"
          >
            {/* Top accent hairline */}
            <div
              style={{ backgroundColor: 'var(--color-primary)' }}
              className="h-[2px] w-full opacity-80"
              aria-hidden="true"
            />

            {/* Customer Identity Header */}
            <Link
              to="/account"
              role="menuitem"
              onClick={() => setOpen(false)}
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                borderBottomColor: 'var(--color-border)',
              }}
              className="block px-5 py-4 border-b group transition-opacity hover:opacity-95"
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    backgroundColor: 'var(--color-btn-bg)',
                    color: 'var(--color-btn-text)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  className="w-9 h-9 shrink-0 flex items-center justify-center text-[11px] font-semibold tracking-[0.14em]"
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[9px] font-semibold tracking-[0.22em] uppercase"
                  >
                    Private Client
                  </p>
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[13.5px] font-medium truncate leading-snug mt-0.5"
                  >
                    {user.fullName}
                  </p>
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[11px] truncate"
                  >
                    {user.email}
                  </p>
                </div>
                <ChevronRight
                  style={{ color: 'var(--color-text-muted)' }}
                  className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                />
              </div>
            </Link>

            {/* Menu Items */}
            <div className="py-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    style={{
                      color: active ? 'var(--color-heading)' : 'var(--color-text)',
                      backgroundColor: active ? 'var(--color-surface-alt)' : 'transparent',
                    }}
                    className="flex items-center justify-between gap-3 px-5 py-2.5 text-[12px] tracking-[0.04em] hover:opacity-75 transition-opacity"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon
                        className="w-[15px] h-[15px] opacity-75 shrink-0"
                        strokeWidth={1.55}
                      />
                      <span className={active ? 'font-medium' : 'font-normal'}>
                        {item.label}
                      </span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        style={{
                          backgroundColor: 'var(--color-surface-alt)',
                          color: 'var(--color-heading)',
                          borderColor: 'var(--color-border)',
                        }}
                        className="px-1.5 py-0.5 text-[10px] font-medium border leading-none"
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Sign Out Footer */}
            <div
              style={{ borderTopColor: 'var(--color-border)' }}
              className="border-t p-2"
            >
              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                style={{ color: 'var(--color-heading)' }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:opacity-65 transition-opacity cursor-pointer"
              >
                <LogOut className="w-[15px] h-[15px] opacity-80" strokeWidth={1.55} />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
