import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronDown,
  CreditCard,
  Heart,
  LayoutGrid,
  Loader2,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  Server,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useCms } from '../../context/CmsContext';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { customerAccountApi } from '../../services/customerAccountApi';
import type { Order } from '../../admin/types/admin';
import type {
  AccountSectionSlug,
  CustomerAccountProfile,
  CustomerAccountSettings,
  CustomerAddress,
  CustomerPaymentPreferences,
} from '../../types/account';
import { AccountOverviewSection } from './AccountOverviewSection';
import { AccountProfileSection } from './AccountProfileSection';
import { AccountOrdersSection } from './AccountOrdersSection';
import { AccountWishlistSection } from './AccountWishlistSection';
import { AccountAddressesSection } from './AccountAddressesSection';
import { AccountPaymentsSection } from './AccountPaymentsSection';
import { AccountSettingsSection } from './AccountSettingsSection';

const SIDEBAR_ITEMS: {
  slug: AccountSectionSlug;
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { slug: 'overview', label: 'Overview', to: '/account', icon: LayoutGrid },
  { slug: 'profile', label: 'Personal Information', to: '/account/profile', icon: User },
  { slug: 'orders', label: 'My Orders', to: '/account/orders', icon: Package },
  { slug: 'wishlist', label: 'My Wishlist', to: '/account/wishlist', icon: Heart },
  { slug: 'addresses', label: 'Address Book', to: '/account/addresses', icon: MapPin },
  { slug: 'payments', label: 'Payment Preferences', to: '/account/payments', icon: CreditCard },
  { slug: 'settings', label: 'Account Settings', to: '/account/settings', icon: SlidersHorizontal },
];

const VALID_SECTIONS = new Set<string>(SIDEBAR_ITEMS.map((item) => item.slug));

export const CustomerAccountPage: React.FC = () => {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const { user, signOut } = useCustomerAuth();
  const { state: cmsState } = useCms();
  const { wishlistCount, showToast } = useStore();
  const { setCustomerAppearance } = useTheme();

  const activeSection: AccountSectionSlug =
    section && VALID_SECTIONS.has(section) ? (section as AccountSectionSlug) : 'overview';

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profile, setProfile] = useState<CustomerAccountProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [payments, setPayments] = useState<CustomerPaymentPreferences | null>(null);
  const [settings, setSettings] = useState<CustomerAccountSettings | null>(null);
  const [endpointsOpen, setEndpointsOpen] = useState(false);

  const loadAccountData = async () => {
    if (!user) return;
    setLoading(true);
    setLoadError(null);

    const [profileRes, ordersRes, addressesRes, paymentsRes, settingsRes] =
      await Promise.all([
        customerAccountApi.getProfile(user.id, {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          provider: user.provider,
          joinedAt: user.joinedAt,
        }),
        customerAccountApi.getOrders(user.id, user.email, cmsState.orders),
        customerAccountApi.getAddresses(user.id),
        customerAccountApi.getPaymentPreferences(user.id),
        customerAccountApi.getSettings(user.id),
      ]);

    if (!profileRes.ok || !profileRes.data || !paymentsRes.ok || !paymentsRes.data || !settingsRes.ok || !settingsRes.data) {
      setLoadError(
        profileRes.error ||
          paymentsRes.error ||
          settingsRes.error ||
          'Unable to load your customer account right now.',
      );
      setLoading(false);
      return;
    }

    setProfile(profileRes.data);
    setOrders(ordersRes.ok && ordersRes.data ? ordersRes.data : []);
    setAddresses(addressesRes.ok && addressesRes.data ? addressesRes.data : []);
    setPayments(paymentsRes.data);
    setSettings(settingsRes.data);
    setCustomerAppearance(settingsRes.data.appearance);
    setLoading(false);
  };

  useEffect(() => {
    void loadAccountData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.email, cmsState.orders.length]);

  const handleSignOut = () => {
    signOut();
    showToast('Signed out of your Private Client account');
    navigate('/', { replace: true });
  };

  if (!user) return null;

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0) || ''}`.toUpperCase();

  return (
    <main
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text)',
      }}
      className="min-h-[82vh] py-8 sm:py-12 lg:py-14"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Mobile Compact Client Strip + Horizontal Navigation */}
        <div className="lg:hidden mb-6 space-y-4">
          <div
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-card)',
            }}
            className="border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                style={{
                  backgroundColor: 'var(--color-btn-bg)',
                  color: 'var(--color-btn-text)',
                }}
                className="w-10 h-10 shrink-0 flex items-center justify-center text-[11px] font-semibold tracking-[0.14em]"
              >
                {initials}
              </div>
              <div className="min-w-0">
                <p
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[14px] font-medium truncate"
                >
                  {profile ? `${profile.firstName} ${profile.lastName}` : user.fullName}
                </p>
                <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] truncate">
                  {profile?.email ?? user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-heading)' }}
              className="border px-3 py-2 text-[10px] font-medium tracking-[0.16em] uppercase inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Touch-friendly Mobile Section Strip */}
          <nav
            aria-label="Account sections"
            className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.slug;
              return (
                <Link
                  key={item.slug}
                  to={item.to}
                  style={{
                    backgroundColor: active ? 'var(--color-btn-bg)' : 'var(--color-surface)',
                    color: active ? 'var(--color-btn-text)' : 'var(--color-heading)',
                    borderColor: active ? 'var(--color-btn-bg)' : 'var(--color-border)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  className="shrink-0 min-h-[42px] px-3.5 py-2 border inline-flex items-center gap-2 text-[10.5px] font-medium tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.55} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop Two-Column Dashboard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-5 sticky top-24">
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                borderRadius: 'var(--radius-card)',
              }}
              className="border overflow-hidden"
            >
              {/* Sidebar Client Header */}
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderBottomColor: 'var(--color-border)',
                }}
                className="p-5 border-b"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    style={{
                      backgroundColor: 'var(--color-btn-bg)',
                      color: 'var(--color-btn-text)',
                    }}
                    className="w-11 h-11 shrink-0 flex items-center justify-center text-[12px] font-semibold tracking-[0.16em]"
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[9.5px] font-semibold tracking-[0.22em] uppercase"
                    >
                      Private Client
                    </p>
                    <p
                      style={{ color: 'var(--color-heading)' }}
                      className="text-[14.5px] font-medium truncate mt-0.5"
                    >
                      {profile ? `${profile.firstName} ${profile.lastName}` : user.fullName}
                    </p>
                    <p
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[11.5px] truncate"
                    >
                      {profile?.email ?? user.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* 7 Navigation Items */}
              <nav aria-label="Customer account sidebar" className="py-2">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.slug;
                  return (
                    <Link
                      key={item.slug}
                      to={item.to}
                      style={{
                        backgroundColor: active ? 'var(--color-surface-alt)' : 'transparent',
                        color: active ? 'var(--color-heading)' : 'var(--color-text)',
                        borderLeftColor: active ? 'var(--color-primary)' : 'transparent',
                      }}
                      className="flex items-center justify-between gap-3 px-5 py-3 text-[12.5px] border-l-2 transition-colors hover:opacity-75"
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon
                          className="w-4 h-4 shrink-0 opacity-80"
                          strokeWidth={1.55}
                        />
                        <span className={active ? 'font-medium' : 'font-normal'}>
                          {item.label}
                        </span>
                      </span>
                      {item.slug === 'wishlist' && wishlistCount > 0 && (
                        <span
                          style={{
                            backgroundColor: 'var(--color-surface)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-heading)',
                          }}
                          className="px-1.5 py-0.5 text-[10px] border leading-none"
                        >
                          {wishlistCount}
                        </span>
                      )}
                      {item.slug === 'orders' && orders.length > 0 && (
                        <span
                          style={{
                            backgroundColor: 'var(--color-surface)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-heading)',
                          }}
                          className="px-1.5 py-0.5 text-[10px] border leading-none"
                        >
                          {orders.length}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Sign Out Footer */}
              <div style={{ borderTopColor: 'var(--color-border)' }} className="border-t p-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{ color: 'var(--color-heading)' }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-[11px] font-medium tracking-[0.2em] uppercase hover:opacity-65 transition-opacity cursor-pointer"
                >
                  <LogOut className="w-4 h-4 opacity-80" strokeWidth={1.55} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Transparent Backend Integration Status Card */}
            {customerAccountApi.mode === 'local-preview' && (
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border p-4 text-[11px] space-y-2.5"
              >
                <button
                  type="button"
                  onClick={() => setEndpointsOpen((v) => !v)}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span
                    style={{ color: 'var(--color-heading)' }}
                    className="inline-flex items-center gap-2 font-semibold tracking-[0.14em] uppercase text-[9.5px]"
                  >
                    <Server className="w-3.5 h-3.5 opacity-75" />
                    <span>API Ready · Local Preview</span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      endpointsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <p style={{ color: 'var(--color-text-muted)' }} className="leading-relaxed">
                  No backend server detected (<code className="font-mono text-[10px]">VITE_API_BASE_URL</code> unset). Changes save locally per customer ID without storing passwords.
                </p>
                {endpointsOpen && (
                  <ul
                    style={{ borderTopColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                    className="pt-2 border-t space-y-1 font-mono text-[10px] max-h-44 overflow-y-auto"
                  >
                    {customerAccountApi.endpoints.map((ep) => (
                      <li key={`${ep.method}-${ep.path}`}>
                        <strong style={{ color: 'var(--color-heading)' }}>{ep.method}</strong>{' '}
                        {ep.path}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </aside>

          {/* Right Main Content Column */}
          <section className="lg:col-span-9 min-w-0">
            {loading ? (
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border p-16 flex flex-col items-center justify-center gap-3 text-center"
              >
                <Loader2
                  style={{ color: 'var(--color-accent)' }}
                  className="w-6 h-6 animate-spin"
                />
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[11px] tracking-[0.2em] uppercase"
                >
                  Loading Private Client Account...
                </p>
              </div>
            ) : loadError || !profile || !payments || !settings ? (
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: '#D6A4A0',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border p-10 text-center space-y-4"
              >
                <AlertCircle className="w-7 h-7 mx-auto text-[#9B2E26]" />
                <h2 style={{ color: 'var(--color-heading)' }} className="font-editorial text-2xl">
                  Unable to Load Account
                </h2>
                <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px]">
                  {loadError ?? 'Something went wrong while fetching your profile.'}
                </p>
                <button
                  type="button"
                  onClick={() => void loadAccountData()}
                  className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeSection === 'overview' && (
                    <AccountOverviewSection
                      profile={profile}
                      orders={orders}
                      addresses={addresses}
                      payments={payments}
                      settings={settings}
                      wishlistCount={wishlistCount}
                    />
                  )}
                  {activeSection === 'profile' && (
                    <AccountProfileSection
                      profile={profile}
                      onProfileUpdated={setProfile}
                    />
                  )}
                  {activeSection === 'orders' && (
                    <AccountOrdersSection
                      orders={orders}
                      customerEmail={profile.email}
                    />
                  )}
                  {activeSection === 'wishlist' && <AccountWishlistSection />}
                  {activeSection === 'addresses' && (
                    <AccountAddressesSection
                      customerId={profile.customerId}
                      defaultRecipientName={`${profile.firstName} ${profile.lastName}`.trim()}
                      defaultPhone={profile.phone}
                      addresses={addresses}
                      onAddressesUpdated={setAddresses}
                    />
                  )}
                  {activeSection === 'payments' && (
                    <AccountPaymentsSection
                      customerId={profile.customerId}
                      payments={payments}
                      onPaymentsUpdated={setPayments}
                    />
                  )}
                  {activeSection === 'settings' && (
                    <AccountSettingsSection
                      customerId={profile.customerId}
                      customerEmail={profile.email}
                      settings={settings}
                      onSettingsUpdated={setSettings}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};
