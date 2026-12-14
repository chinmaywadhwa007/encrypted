import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Moon, Search, ShoppingBag, Sun } from 'lucide-react';
import type { DepartmentSlug } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { useTheme } from '../../context/ThemeContext';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { customerAccountApi } from '../../services/customerAccountApi';
import { runThemeCurtainTransition } from '../../utils/themeTransition';
import { MegaMenu } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { NavbarAccountDropdown } from '../account/NavbarAccountDropdown';

interface TabMetrics {
  left: number;
  width: number;
}

const FILLET_SIZE = 10;
const TAB_HEIGHT = 32;

export const Navbar: React.FC = () => {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useState<TabMetrics | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const location = useLocation();
  const { state } = useCms();
  const { isDarkMode, toggleAppearance } = useTheme();
  const { isAuthenticated, user } = useCustomerAuth();
  const {
    cartCount,
    wishlistCount,
    bagPulseCount,
    wishlistPulseCount,
    bagButtonRef,
    wishlistButtonRef,
    openCart,
    openWishlist,
    openSearch,
  } = useStore();

  const handleToggleAppearance = () => {
    runThemeCurtainTransition(() => {
      const nextPref = toggleAppearance();
      if (isAuthenticated && user) {
        void customerAccountApi.updateSettings(user.id, { appearance: nextPref });
      }
    });
  };

  const visibleNavItems = useMemo(() => {
    return [...state.categories]
      .filter((c) => {
        if (!c.visible) return false;
        const maybeMenu = state.megaMenusPublished[c.slug as DepartmentSlug];
        if (maybeMenu && maybeMenu.visible === false) return false;
        return true;
      })
      .sort((a, b) => a.order - b.order)
      .map((c) => {
        const maybeMenu = state.megaMenusPublished[c.slug as DepartmentSlug];
        return {
          slug: c.slug,
          label: maybeMenu?.label || c.name.toUpperCase(),
          hasMegaMenu: Boolean(maybeMenu),
        };
      });
  }, [state.categories, state.megaMenusPublished]);

  const routeDepartment =
    visibleNavItems.find((d) => location.pathname === `/shop/${d.slug}`)?.slug ?? null;

  const focusedDepartment: string | null = hoveredSlug ?? routeDepartment;

  const activeMegaMenuData =
    hoveredSlug && hoveredSlug in state.megaMenusPublished
      ? state.megaMenusPublished[hoveredSlug as DepartmentSlug]
      : null;

  const measureTab = (slug: string | null) => {
    if (!slug || !navRef.current) {
      setTab(null);
      return;
    }
    const el = itemRefs.current[slug];
    if (!el) return;

    const center = el.offsetLeft + el.offsetWidth / 2;
    // Compact rounded pill hugging the word + 10px concave outer bottom fillets
    const totalWidth = el.offsetWidth + 22 + FILLET_SIZE * 2;
    setTab({
      left: center - totalWidth / 2,
      width: totalWidth,
    });
  };

  useLayoutEffect(() => {
    measureTab(focusedDepartment);
  }, [focusedDepartment, visibleNavItems]);

  useEffect(() => {
    const handleResize = () => measureTab(focusedDepartment);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [focusedDepartment]);

  return (
    <>
      <header
        onMouseLeave={() => setHoveredSlug(null)}
        style={{
          backgroundColor: 'var(--color-nav-bg-translucent)',
          color: 'var(--color-nav-text)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
          transform: 'translateZ(0)',
        }}
        className="sticky top-0 z-40 w-full backdrop-blur-[6px] will-change-transform transition-colors"
      >
        {/* Seamless subtle bottom seam connecting smoothly into the curved tab shoulders */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: 'var(--color-primary)' }}
          className={`pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-300 z-20 ${
            tab ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 h-16 lg:h-[68px] flex items-center justify-between gap-2 lg:grid lg:grid-cols-3">
          {/* Left: Desktop Categories Wrapped Inside Bottom-Anchored Gliding Curved Tab */}
          <div className="flex items-center lg:items-end h-full shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 -ml-1.5 inline-flex items-center justify-center hover:opacity-65 transition-opacity cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <nav
              ref={navRef}
              aria-label="Primary categories"
              className="hidden lg:flex items-end gap-7 xl:gap-9 relative h-full"
            >
              {/* Compact Bottom-Rising Curved Tab Gliding Directly Behind MEN / WOMEN / KIDS / ACCESSORIES */}
              <AnimatePresence>
                {tab && (
                  <motion.div
                    key="nav-curved-bottom-tab"
                    initial={{
                      opacity: 0,
                      y: TAB_HEIGHT,
                      x: tab.left,
                      width: tab.width,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      x: tab.left,
                      width: tab.width,
                    }}
                    exit={{
                      opacity: 0,
                      y: TAB_HEIGHT,
                      transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                    }}
                    transition={{
                      x: { type: 'spring', stiffness: 430, damping: 32, mass: 0.7 },
                      width: { type: 'spring', stiffness: 430, damping: 32, mass: 0.7 },
                      y: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.16 },
                    }}
                    aria-hidden="true"
                    style={{ height: `${TAB_HEIGHT}px` }}
                    className="pointer-events-none absolute bottom-0 left-0 z-0 flex items-end"
                  >
                    {/* Left Circular Concave Bottom Fillet */}
                    <svg
                      width={FILLET_SIZE}
                      height={FILLET_SIZE}
                      viewBox={`0 0 ${FILLET_SIZE} ${FILLET_SIZE}`}
                      fill="none"
                      className="shrink-0 -mr-[0.5px]"
                    >
                      <path
                        d={`M 0 ${FILLET_SIZE} A ${FILLET_SIZE} ${FILLET_SIZE} 0 0 0 ${FILLET_SIZE} 0 L ${FILLET_SIZE} ${FILLET_SIZE} Z`}
                        fill="var(--color-primary)"
                      />
                    </svg>

                    {/* Compact Rounded-Top Tab Body Wrapping the Word */}
                    <div
                      className="flex-1 rounded-t-[13px]"
                      style={{
                        height: `${TAB_HEIGHT}px`,
                        backgroundColor: 'var(--color-primary)',
                      }}
                    />

                    {/* Right Circular Concave Bottom Fillet */}
                    <svg
                      width={FILLET_SIZE}
                      height={FILLET_SIZE}
                      viewBox={`0 0 ${FILLET_SIZE} ${FILLET_SIZE}`}
                      fill="none"
                      className="shrink-0 -ml-[0.5px]"
                    >
                      <path
                        d={`M 0 0 A ${FILLET_SIZE} ${FILLET_SIZE} 0 0 0 ${FILLET_SIZE} ${FILLET_SIZE} L 0 ${FILLET_SIZE} Z`}
                        fill="var(--color-primary)"
                      />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {visibleNavItems.map((dept) => {
                const isActive = focusedDepartment === dept.slug;
                return (
                  <div
                    key={dept.slug}
                    ref={(el) => {
                      itemRefs.current[dept.slug] = el;
                    }}
                    onMouseEnter={() => setHoveredSlug(dept.slug)}
                    className="relative z-10 flex items-end h-full shrink-0"
                  >
                    <Link
                      to={`/shop/${dept.slug}`}
                      onClick={() => setHoveredSlug(null)}
                      style={{
                        height: `${TAB_HEIGHT}px`,
                        color: isActive ? 'var(--color-background)' : 'var(--color-nav-text)',
                      }}
                      className={`inline-flex items-center px-1 text-[11px] font-medium tracking-[0.2em] uppercase whitespace-nowrap transition-opacity duration-200 ${
                        isActive ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      {dept.label}
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Center: Bold Brand Wordmark */}
          <div className="flex justify-center min-w-0">
            <Link
              to="/"
              onClick={() => setHoveredSlug(null)}
              style={{ color: 'var(--color-nav-text)' }}
              className="text-[17px] tracking-[0.22em] pl-[0.22em] sm:text-[22px] sm:tracking-[0.26em] sm:pl-[0.26em] lg:text-[27px] lg:tracking-[0.28em] lg:pl-[0.28em] font-extrabold hover:opacity-80 transition-opacity select-none whitespace-nowrap"
            >
              {state.settings.logoText || 'ENCRIPTED'}
            </Link>
          </div>

          {/* Right: Mobile Icon Toggle + Desktop Sliding Capsule + Utility Icons */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-4 shrink-0">
            {/* Mobile (<640px): Minimal 18px outline Sun/Moon icon matching Search/Heart/Bag */}
            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              onClick={handleToggleAppearance}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="sm:hidden p-1.5 inline-flex items-center justify-center hover:opacity-60 transition-opacity cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDarkMode ? (
                  <motion.span
                    key="mobile-theme-sun"
                    initial={{ opacity: 0, scale: 0.72, y: 3 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.72, y: -3 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center justify-center"
                  >
                    <Sun className="w-[18px] h-[18px]" strokeWidth={1.6} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="mobile-theme-moon"
                    initial={{ opacity: 0, scale: 0.72, y: 3 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.72, y: -3 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center justify-center"
                  >
                    <Moon className="w-[18px] h-[18px]" strokeWidth={1.6} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Tablet/Desktop (sm+): Sliding Capsule Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              onClick={handleToggleAppearance}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{
                backgroundColor: isDarkMode
                  ? 'var(--color-surface)'
                  : 'color-mix(in srgb, var(--color-primary) 9%, var(--color-surface))',
                borderColor: 'var(--color-border)',
              }}
              className="hidden sm:inline-flex relative overflow-hidden w-[52px] h-[26px] rounded-full p-[2px] border box-border items-center shrink-0 transition-colors duration-300 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2"
            >
              {/* Inner padded track guarantees thumb stays strictly inside capsule bounds */}
              <span className="relative block w-full h-full">
                {/* Static track cues */}
                <span
                  aria-hidden="true"
                  style={{ color: 'var(--color-nav-text)' }}
                  className="pointer-events-none absolute inset-y-0 inset-x-[4px] flex items-center justify-between opacity-45"
                >
                  <Sun className="w-2.5 h-2.5" strokeWidth={1.7} />
                  <Moon className="w-2.5 h-2.5" strokeWidth={1.7} />
                </span>

                {/* Gliding thumb locked to 0%..100% track span */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    left: isDarkMode ? '100%' : '0%',
                    x: isDarkMode ? '-100%' : '0%',
                    boxShadow: isDarkMode
                      ? '0 0 10px rgba(201, 123, 92, 0.52)'
                      : '0 0 7px rgba(185, 107, 77, 0.32)',
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }}
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-btn-text)',
                  }}
                  className="absolute top-0 bottom-0 z-10 w-[20px] h-[20px] rounded-full flex items-center justify-center"
                >
                  <motion.span
                    key={isDarkMode ? 'thumb-moon' : 'thumb-sun'}
                    initial={{ scale: 0.72, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="inline-flex items-center justify-center"
                  >
                    {isDarkMode ? (
                      <Moon className="w-3 h-3" strokeWidth={1.8} />
                    ) : (
                      <Sun className="w-3 h-3" strokeWidth={1.8} />
                    )}
                  </motion.span>
                </motion.span>
              </span>
            </button>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search collection"
              className="p-1.5 inline-flex items-center justify-center hover:opacity-60 transition-opacity cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <NavbarAccountDropdown />

            {/* Wishlist Target */}
            <button
              ref={wishlistButtonRef}
              type="button"
              onClick={openWishlist}
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative p-1.5 inline-flex items-center justify-center hover:opacity-60 transition-opacity cursor-pointer"
            >
              <motion.span
                key={`wish-icon-${wishlistPulseCount}`}
                initial={wishlistPulseCount > 0 ? { scale: 1.3 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex"
              >
                <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              </motion.span>

              {wishlistPulseCount > 0 && (
                <motion.span
                  key={`wish-ring-${wishlistPulseCount}`}
                  initial={{ scale: 0.7, opacity: 0.75 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  style={{ borderColor: 'var(--color-primary)' }}
                  className="pointer-events-none absolute inset-0 rounded-full border"
                />
              )}

              {wishlistCount > 0 && (
                <motion.span
                  key={`wish-badge-${wishlistCount}`}
                  initial={{ scale: 1.35 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-background)',
                  }}
                  className="absolute -top-0.5 -right-1 min-w-[16px] h-[16px] px-1 text-[9px] font-semibold flex items-center justify-center leading-none"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </button>

            {/* Shopping Bag Target */}
            <button
              ref={bagButtonRef}
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${cartCount})`}
              className="relative p-1.5 inline-flex items-center justify-center hover:opacity-60 transition-opacity cursor-pointer"
            >
              <motion.span
                key={`bag-icon-${bagPulseCount}`}
                initial={bagPulseCount > 0 ? { scale: 1.32, y: -2 } : false}
                animate={{ scale: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex"
              >
                <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              </motion.span>

              {bagPulseCount > 0 && (
                <motion.span
                  key={`bag-ring-${bagPulseCount}`}
                  initial={{ scale: 0.7, opacity: 0.8 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  style={{ borderColor: 'var(--color-primary)' }}
                  className="pointer-events-none absolute inset-0 rounded-full border"
                />
              )}

              {cartCount > 0 && (
                <motion.span
                  key={`bag-badge-${cartCount}`}
                  initial={{ scale: 1.4 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-background)',
                  }}
                  className="absolute -top-0.5 -right-1 min-w-[16px] h-[16px] px-1 text-[9px] font-semibold flex items-center justify-center leading-none"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        <AnimatePresence>
          {activeMegaMenuData && (
            <MegaMenu
              data={activeMegaMenuData}
              onClose={() => setHoveredSlug(null)}
            />
          )}
        </AnimatePresence>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
};
