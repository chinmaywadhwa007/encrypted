import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Moon, Sun, X } from 'lucide-react';
import type { DepartmentSlug } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { useTheme } from '../../context/ThemeContext';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { customerAccountApi } from '../../services/customerAccountApi';
import { runThemeCurtainTransition } from '../../utils/themeTransition';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const { openAccount, openAppModal, showToast } = useStore();
  const { state } = useCms();
  const { isDarkMode, toggleAppearance } = useTheme();
  const { user, isAuthenticated, signOut } = useCustomerAuth();
  const [expandedDept, setExpandedDept] = useState<string | null>('women');

  const visibleCategories = useMemo(
    () =>
      [...state.categories]
        .filter((c) => {
          if (!c.visible) return false;
          const maybeMenu = state.megaMenusPublished[c.slug as DepartmentSlug];
          if (maybeMenu && maybeMenu.visible === false) return false;
          return true;
        })
        .sort((a, b) => a.order - b.order),
    [state.categories, state.megaMenusPublished],
  );

  const toggleDept = (slug: string) => {
    setExpandedDept((prev) => (prev === slug ? null : slug));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111111]/55 backdrop-blur-[2px] z-50"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
            style={{
              backgroundColor: 'var(--color-nav-bg)',
              color: 'var(--color-nav-text)',
            }}
            className="fixed top-0 left-0 bottom-0 w-full max-w-sm z-50 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div
                style={{
                  backgroundColor: 'var(--color-nav-bg)',
                  borderBottomColor: 'var(--color-border)',
                }}
                className="sticky top-0 z-10 flex items-center justify-between px-6 h-16 border-b"
              >
                <span className="text-[18px] font-bold tracking-[0.26em]">
                  {state.settings.logoText || 'ENCRIPTED'}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 -mr-2 flex items-center justify-center hover:opacity-60 transition-opacity cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="px-6 py-6">
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] tracking-[0.24em] uppercase mb-3"
                >
                  WINTER 2026 — THE WINTER EDIT
                </p>

                {/* Accordion Department Navigation */}
                <nav style={{ borderColor: 'var(--color-border)' }} className="divide-y">
                  {visibleCategories.map((cat) => {
                    const isExpanded = expandedDept === cat.slug;
                    const menuData = state.megaMenusPublished[cat.slug as DepartmentSlug];
                    const label = menuData?.label || cat.name.toUpperCase();

                    if (!menuData) {
                      return (
                        <Link
                          key={cat.id}
                          to={`/shop/${cat.slug}`}
                          onClick={onClose}
                          style={{ borderColor: 'var(--color-border)' }}
                          className="min-h-[52px] py-3.5 flex items-center justify-between text-[13px] font-semibold tracking-[0.2em] uppercase group"
                        >
                          <span>{label}</span>
                          <ArrowRight
                            className="w-4 h-4 opacity-70 transition-transform duration-300 group-hover:translate-x-1"
                            strokeWidth={1.5}
                          />
                        </Link>
                      );
                    }

                    return (
                      <div key={cat.id} style={{ borderColor: 'var(--color-border)' }}>
                        <button
                          type="button"
                          onClick={() => toggleDept(cat.slug)}
                          aria-expanded={isExpanded}
                          className="w-full min-h-[52px] py-3.5 flex items-center justify-between text-[13px] font-semibold tracking-[0.2em] uppercase cursor-pointer"
                        >
                          <span>{label}</span>
                          <ChevronDown
                            className={`w-4 h-4 opacity-70 transition-transform duration-300 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            strokeWidth={1.5}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="pb-5 pt-1 space-y-5">
                                {menuData.columns.map((col) => (
                                  <div key={col.heading}>
                                    <p
                                      style={{ color: 'var(--color-accent)' }}
                                      className="text-[9px] font-semibold tracking-[0.22em] uppercase mb-2"
                                    >
                                      {col.heading}
                                    </p>
                                    <ul className="space-y-0.5">
                                      {col.links.map((link) => (
                                        <li key={link.label}>
                                          <Link
                                            to={link.to}
                                            onClick={onClose}
                                            className="flex items-center min-h-[40px] text-[13px] opacity-80 hover:opacity-100 transition-opacity"
                                          >
                                            {link.label}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}

                                <Link
                                  to={`/shop/${cat.slug}`}
                                  onClick={onClose}
                                  style={{ borderBottomColor: 'var(--color-primary)' }}
                                  className="inline-flex items-center gap-2 min-h-[44px] text-[10px] font-semibold tracking-[0.22em] uppercase border-b pb-0.5"
                                >
                                  <span>VIEW ALL {label}</span>
                                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                                </Link>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}

                  <Link
                    to="/lookbook"
                    onClick={onClose}
                    style={{ borderColor: 'var(--color-border)' }}
                    className="min-h-[52px] py-3.5 flex items-center justify-between text-[13px] font-semibold tracking-[0.2em] uppercase group"
                  >
                    <span>LOOKBOOK</span>
                    <ArrowRight
                      className="w-4 h-4 opacity-70 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </Link>
                </nav>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                borderTopColor: 'var(--color-border)',
              }}
              className="px-6 py-5 border-t space-y-1 text-[11px] tracking-[0.16em] uppercase opacity-90"
            >
              {isAuthenticated && user ? (
                <div
                  style={{ borderBottomColor: 'var(--color-border)' }}
                  className="pb-3 mb-2 border-b space-y-1"
                >
                  <div className="py-1.5 normal-case tracking-normal">
                    <p
                      style={{ color: 'var(--color-heading)' }}
                      className="text-[13px] font-medium"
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
                  <Link
                    to="/account"
                    onClick={onClose}
                    className="flex items-center min-h-[38px] hover:opacity-70"
                  >
                    My Account Dashboard
                  </Link>
                  <Link
                    to="/account/orders"
                    onClick={onClose}
                    className="flex items-center min-h-[38px] hover:opacity-70"
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/account/settings"
                    onClick={onClose}
                    className="flex items-center min-h-[38px] hover:opacity-70"
                  >
                    Account Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      onClose();
                      showToast('Signed out of your Private Client account');
                    }}
                    className="flex items-center w-full min-h-[38px] text-left hover:opacity-70 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAccount();
                  }}
                  className="flex items-center w-full min-h-[42px] text-left hover:opacity-70 cursor-pointer"
                >
                  Account & Sign In
                </button>
              )}
              <Link
                to="/track-order"
                onClick={onClose}
                className="flex items-center min-h-[42px] hover:opacity-70"
              >
                Track Order
              </Link>
              <Link
                to="/help"
                onClick={onClose}
                className="flex items-center min-h-[42px] hover:opacity-70"
              >
                Client Care & Help
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAppModal();
                }}
                className="flex items-center w-full min-h-[42px] text-left hover:opacity-70 cursor-pointer"
              >
                Download App
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={isDarkMode}
                onClick={() => {
                  runThemeCurtainTransition(() => {
                    const nextPref = toggleAppearance();
                    if (isAuthenticated && user) {
                      void customerAccountApi.updateSettings(user.id, { appearance: nextPref });
                    }
                  });
                }}
                className="flex items-center justify-between w-full min-h-[42px] text-left hover:opacity-75 cursor-pointer"
              >
                <span>{isDarkMode ? 'Light Appearance' : 'Dark Appearance'}</span>
                <span
                  style={{
                    backgroundColor: isDarkMode
                      ? 'var(--color-surface)'
                      : 'color-mix(in srgb, var(--color-primary) 9%, var(--color-surface))',
                    borderColor: 'var(--color-border)',
                  }}
                  className="relative overflow-hidden w-[46px] h-[24px] rounded-full p-[2px] border box-border inline-flex items-center shrink-0"
                >
                  <span className="relative block w-full h-full">
                    <motion.span
                      initial={false}
                      animate={{
                        left: isDarkMode ? '100%' : '0%',
                        x: isDarkMode ? '-100%' : '0%',
                      }}
                      transition={{ type: 'spring', stiffness: 240, damping: 28, mass: 0.9 }}
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-btn-text)',
                      }}
                      className="absolute top-0 bottom-0 w-[18px] h-[18px] rounded-full flex items-center justify-center"
                    >
                      {isDarkMode ? (
                        <Moon className="w-2.5 h-2.5" strokeWidth={1.8} />
                      ) : (
                        <Sun className="w-2.5 h-2.5" strokeWidth={1.8} />
                      )}
                    </motion.span>
                  </span>
                </span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
