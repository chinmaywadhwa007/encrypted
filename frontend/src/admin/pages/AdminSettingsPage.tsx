import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  CreditCard,
  Image as ImageIcon,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Store,
  Truck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  StatusBadge,
} from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';
import { ROLE_LABELS, ROLE_PERMISSIONS } from '../utils/permissions';
import type { AdminRole, AdminUser } from '../types/admin';

type SettingsTab = 'store' | 'shipping' | 'payments' | 'users';

const storeFormSchema = z.object({
  storeName: z.string().trim().min(2, 'Store name is required'),
  tagline: z.string().trim().min(2),
  logoText: z.string().trim().min(2),
  faviconUrl: z.string(),
  contactEmail: z.string().email('Valid contact email required'),
  contactPhone: z.string().min(6),
  conciergePopupHeading: z.string().optional(),
  conciergePopupMessage: z.string().optional(),
  conciergeHours: z.string().optional(),
  country: z.string().min(2),
  instagramUrl: z.string(),
  twitterUrl: z.string(),
  pinterestUrl: z.string(),
  returnPolicySummary: z.string().min(5),
  footerCopyright: z.string().min(4),
});

type StoreFormValues = z.infer<typeof storeFormSchema>;

const shippingSchema = z.object({
  freeShippingThreshold: z.number().min(0),
  flatShippingFee: z.number().min(0),
  taxRatePercent: z.number().min(0).max(40),
  lowStockThreshold: z.number().int().min(1),
  deliveryTimelineText: z.string().min(4),
});

type ShippingFormValues = z.infer<typeof shippingSchema>;

export const AdminSettingsPage: React.FC = () => {
  const { pathname } = useLocation();
  const { state, updateSettings, saveAdminUser, toggleAdminUserStatus } = useCms();
  const { currentUser, can } = useAdminAuth();

  const activeTab: SettingsTab = pathname.includes('/shipping')
    ? 'shipping'
    : pathname.includes('/payments')
      ? 'payments'
      : pathname.includes('/users')
        ? 'users'
        : 'store';

  const [faviconPickerOpen, setFaviconPickerOpen] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<AdminRole>('CONTENT_MANAGER');

  const [gateways, setGateways] = useState(state.settings.paymentGateways);

  useEffect(() => {
    setGateways(state.settings.paymentGateways);
  }, [state.settings.paymentGateways]);

  const storeForm = useForm<StoreFormValues>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: {
      storeName: state.settings.storeName,
      tagline: state.settings.tagline,
      logoText: state.settings.logoText,
      faviconUrl: state.settings.faviconUrl,
      contactEmail: state.settings.contactEmail,
      contactPhone: state.settings.contactPhone,
      conciergePopupHeading:
        state.settings.conciergePopupHeading ?? 'Speak With Our Private Client Desk',
      conciergePopupMessage:
        state.settings.conciergePopupMessage ??
        'Connect directly with our studio concierge for sizing guidance, garment availability, or priority order assistance.',
      conciergeHours: state.settings.conciergeHours ?? 'Mon – Sat · 10:00 AM – 8:00 PM IST',
      country: state.settings.country,
      instagramUrl: state.settings.instagramUrl,
      twitterUrl: state.settings.twitterUrl,
      pinterestUrl: state.settings.pinterestUrl,
      returnPolicySummary: state.settings.returnPolicySummary,
      footerCopyright: state.settings.footerCopyright,
    },
  });

  const shippingForm = useForm<ShippingFormValues>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      freeShippingThreshold: state.settings.freeShippingThreshold,
      flatShippingFee: state.settings.flatShippingFee,
      taxRatePercent: state.settings.taxRatePercent,
      lowStockThreshold: state.settings.lowStockThreshold,
      deliveryTimelineText: state.settings.deliveryTimelineText,
    },
  });

  useEffect(() => {
    storeForm.reset({
      storeName: state.settings.storeName,
      tagline: state.settings.tagline,
      logoText: state.settings.logoText,
      faviconUrl: state.settings.faviconUrl,
      contactEmail: state.settings.contactEmail,
      contactPhone: state.settings.contactPhone,
      conciergePopupHeading:
        state.settings.conciergePopupHeading ?? 'Speak With Our Private Client Desk',
      conciergePopupMessage:
        state.settings.conciergePopupMessage ??
        'Connect directly with our studio concierge for sizing guidance, garment availability, or priority order assistance.',
      conciergeHours: state.settings.conciergeHours ?? 'Mon – Sat · 10:00 AM – 8:00 PM IST',
      country: state.settings.country,
      instagramUrl: state.settings.instagramUrl,
      twitterUrl: state.settings.twitterUrl,
      pinterestUrl: state.settings.pinterestUrl,
      returnPolicySummary: state.settings.returnPolicySummary,
      footerCopyright: state.settings.footerCopyright,
    });
    shippingForm.reset({
      freeShippingThreshold: state.settings.freeShippingThreshold,
      flatShippingFee: state.settings.flatShippingFee,
      taxRatePercent: state.settings.taxRatePercent,
      lowStockThreshold: state.settings.lowStockThreshold,
      deliveryTimelineText: state.settings.deliveryTimelineText,
    });
  }, [state.settings, storeForm, shippingForm]);

  if (activeTab === 'users' && !can('users:manage')) {
    return <AccessDeniedPanel requiredRole="Super Admin" />;
  }
  if (activeTab !== 'users' && !can('settings:manage')) {
    return <AccessDeniedPanel requiredRole="Admin or Super Admin" />;
  }

  const tabs: { id: SettingsTab; label: string; to: string; icon: React.ReactNode }[] = [
    { id: 'store', label: 'Store Profile', to: '/admin/settings', icon: <Store className="w-3.5 h-3.5" /> },
    {
      id: 'shipping',
      label: 'Shipping & Tax',
      to: '/admin/settings/shipping',
      icon: <Truck className="w-3.5 h-3.5" />,
    },
    {
      id: 'payments',
      label: 'Payment Settings',
      to: '/admin/settings/payments',
      icon: <CreditCard className="w-3.5 h-3.5" />,
    },
    {
      id: 'users',
      label: 'Admin Users & Roles',
      to: '/admin/settings/users',
      icon: <Users className="w-3.5 h-3.5" />,
    },
  ];

  const onSaveStore = (values: StoreFormValues) => {
    updateSettings(
      {
        ...state.settings,
        ...values,
      },
      currentUser?.name,
    );
  };

  const onSaveShipping = (values: ShippingFormValues) => {
    updateSettings(
      {
        ...state.settings,
        ...values,
      },
      currentUser?.name,
    );
  };

  const onSavePayments = () => {
    updateSettings(
      {
        ...state.settings,
        paymentGateways: gateways,
      },
      currentUser?.name,
    );
  };

  const handleCreateAdminUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim().includes('@')) return;
    const initials = newUserName
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const user: AdminUser = {
      id: `adm-${Date.now()}`,
      name: newUserName.trim(),
      email: newUserEmail.trim().toLowerCase(),
      role: newUserRole,
      status: 'Active',
      lastLogin: 'Invited — Not signed in',
      avatarInitials: initials || 'AD',
    };
    saveAdminUser(user, currentUser?.name);
    setNewUserName('');
    setNewUserEmail('');
    setUserModalOpen(false);
  };

  const faviconValue = storeForm.watch('faviconUrl');

  return (
    <div>
      <AdminPageHeader
        eyebrow="CONFIGURATION"
        title="Settings & Governance"
        description="Manage storefront identity, Indian INR shipping & GST rules, payment methods, and administrator RBAC accounts."
      />

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-[#E8E6E1] pb-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              to={tab.to}
              className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-medium tracking-[0.16em] uppercase border transition-colors ${isActive
                  ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                  : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919] hover:text-[#191919]'
                }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      {/* TAB 1: STORE SETTINGS */}
      {activeTab === 'store' && (
        <form onSubmit={storeForm.handleSubmit(onSaveStore)} className="space-y-6 max-w-4xl">
          <AdminCard className="p-6 space-y-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A99B89]">
                BRAND IDENTITY
              </p>
              <h2 className="font-editorial text-2xl text-[#191919] mt-1">
                Storefront Profile & Branding
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Store Name *
                </label>
                <input
                  {...storeForm.register('storeName')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Navbar Wordmark *
                </label>
                <input
                  {...storeForm.register('logoText')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] tracking-[0.2em] uppercase text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Currency & Region
                </label>
                <input
                  disabled
                  value={`INR (₹) · ${state.settings.country}`}
                  className="w-full px-3 py-2.5 bg-[#EFECE5] border border-[#E8E6E1] text-[13px] text-[#85817A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Editorial Tagline
              </label>
              <input
                {...storeForm.register('tagline')}
                className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
              <div className="w-16 h-16 border border-[#E8E6E1] bg-[#F5F4F0] overflow-hidden shrink-0 flex items-center justify-center">
                {faviconValue ? (
                  <img src={faviconValue} alt="Favicon" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-5 h-5 text-[#85817A]" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-medium text-[#191919]">Brand Emblem / Favicon</p>
                <p className="text-[11px] text-[#85817A] mt-0.5">
                  Select a studio asset from the Media Library.
                </p>
                <button
                  type="button"
                  onClick={() => setFaviconPickerOpen(true)}
                  className="mt-2 px-3.5 py-1.5 border border-[#E8E6E1] text-[10px] tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                >
                  Choose from Media Library
                </button>
              </div>
            </div>
          </AdminCard>

          <AdminCard className="p-6 space-y-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A99B89]">
                CONCIERGE & SOCIAL
              </p>
              <h2 className="font-editorial text-2xl text-[#191919] mt-1">
                Contact, Policies & Footer
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Concierge Email
                </label>
                <input
                  {...storeForm.register('contactEmail')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Concierge Phone (Call Popup)
                </label>
                <input
                  {...storeForm.register('contactPhone')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Call Popup Heading
                </label>
                <input
                  {...storeForm.register('conciergePopupHeading')}
                  placeholder="Speak With Our Private Client Desk"
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Call Desk Hours
                </label>
                <input
                  {...storeForm.register('conciergeHours')}
                  placeholder="Mon – Sat · 10:00 AM – 8:00 PM IST"
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Call Popup Message
              </label>
              <textarea
                rows={2}
                {...storeForm.register('conciergePopupMessage')}
                placeholder="Connect directly with our studio concierge for sizing guidance, garment availability, or priority order assistance."
                className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Instagram URL
                </label>
                <input
                  {...storeForm.register('instagramUrl')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  X / Twitter URL
                </label>
                <input
                  {...storeForm.register('twitterUrl')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Pinterest URL
                </label>
                <input
                  {...storeForm.register('pinterestUrl')}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Return Policy Summary
              </label>
              <textarea
                rows={2}
                {...storeForm.register('returnPolicySummary')}
                className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Footer Copyright Line
              </label>
              <input
                {...storeForm.register('footerCopyright')}
                className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Sync to Storefront</span>
              </button>
            </div>
          </AdminCard>
        </form>
      )}

      {/* TAB 2: SHIPPING & TAX */}
      {activeTab === 'shipping' && (
        <form onSubmit={shippingForm.handleSubmit(onSaveShipping)} className="max-w-3xl">
          <AdminCard className="p-6 space-y-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A99B89]">
                LOGISTICS & GST RULES
              </p>
              <h2 className="font-editorial text-2xl text-[#191919] mt-1">
                India Shipping Threshold & Taxation
              </h2>
              <p className="text-[12px] text-[#85817A] mt-1">
                Changes to the Free Shipping Threshold immediately update the storefront Announcement
                Bar, Cart progress bar, and checkout shipping calculation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Complimentary Shipping Threshold (INR ₹)
                </label>
                <input
                  type="number"
                  {...shippingForm.register('freeShippingThreshold', { valueAsNumber: true })}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
                <p className="text-[11px] text-[#85817A] mt-1">Default: ₹2,999 across India</p>
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Standard Shipping Fee (INR ₹)
                </label>
                <input
                  type="number"
                  {...shippingForm.register('flatShippingFee', { valueAsNumber: true })}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Apparel GST Rate (%)
                </label>
                <input
                  type="number"
                  {...shippingForm.register('taxRatePercent', { valueAsNumber: true })}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Low-Stock Alert Threshold (Units)
                </label>
                <input
                  type="number"
                  {...shippingForm.register('lowStockThreshold', { valueAsNumber: true })}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Delivery SLA Promise
              </label>
              <input
                {...shippingForm.register('deliveryTimelineText')}
                className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Shipping & Tax Rules</span>
              </button>
            </div>
          </AdminCard>
        </form>
      )}

      {/* TAB 3: PAYMENT SETTINGS */}
      {activeTab === 'payments' && (
        <div className="max-w-3xl space-y-5">
          <AdminCard className="p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A99B89]">
                  CHECKOUT GATEWAYS
                </p>
                <h2 className="font-editorial text-2xl text-[#191919] mt-1">
                  Indian Payment Methods
                </h2>
              </div>
              <div className="inline-flex border border-[#E8E6E1]">
                {(['Test', 'Live'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setGateways((g) => ({ ...g, mode }))}
                    className={`px-4 py-1.5 text-[11px] tracking-[0.16em] uppercase cursor-pointer ${gateways.mode === mode
                        ? 'bg-[#191919] text-[#F5F4F0]'
                        : 'bg-[#FFFFFF] text-[#85817A]'
                      }`}
                  >
                    {mode} Mode
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#E8E6E1] border-t border-b border-[#E8E6E1]">
              {(
                [
                  {
                    key: 'razorpay',
                    label: 'Razorpay Checkout Gateway',
                    desc: 'Primary settlement engine for Indian INR transactions.',
                  },
                  {
                    key: 'upi',
                    label: 'Unified Payments Interface (UPI)',
                    desc: 'GPay, PhonePe, Paytm, and BHIM instant payments.',
                  },
                  {
                    key: 'cards',
                    label: 'Credit & Debit Cards',
                    desc: 'Visa, Mastercard, Amex, and RuPay cards with 3DS.',
                  },
                  {
                    key: 'netbanking',
                    label: 'NetBanking (All Major Indian Banks)',
                    desc: 'HDFC, ICICI, SBI, Axis, Kotak direct transfers.',
                  },
                  {
                    key: 'cod',
                    label: 'Cash on Delivery (COD)',
                    desc: 'Available for select pin codes below ₹25,000.',
                  },
                ] as const
              ).map((item) => {
                const enabled = gateways[item.key];
                return (
                  <div key={item.key} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[13px] font-medium text-[#191919]">{item.label}</p>
                      <p className="text-[12px] text-[#85817A] mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setGateways((g) => ({ ...g, [item.key]: !g[item.key] }))
                      }
                      className={`px-3.5 py-1.5 border text-[10px] font-medium tracking-[0.16em] uppercase cursor-pointer transition-colors ${enabled
                          ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                          : 'bg-[#F5F4F0] text-[#85817A] border-[#E8E6E1]'
                        }`}
                    >
                      {enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onSavePayments}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Payment Settings</span>
              </button>
            </div>
          </AdminCard>
        </div>
      )}

      {/* TAB 4: ADMIN USERS & ROLES */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Backend security transparency banner */}
          <div className="bg-[#FAF9F6] border border-[#A99B89]/60 p-4 flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-[#A99B89] shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#55524C] leading-relaxed">
              <span className="font-semibold text-[#191919]">RBAC Security Note:</span> Frontend
              role gating controls UI visibility in this mock workspace. In production, every admin
              mutation and PII endpoint must enforce signed JWT/session role authorization on the
              backend server.
            </p>
          </div>

          <AdminCard className="overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8E6E1] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                  TEAM ACCESS
                </p>
                <h2 className="font-editorial text-xl text-[#191919] mt-0.5">
                  Administrator Accounts ({state.adminUsers.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUserModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Admin User</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8E6E1] bg-[#FAF9F6] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                    <th className="py-3.5 px-5">Member</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Last Login</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6E1] text-[13px]">
                  {state.adminUsers.map((usr) => (
                    <tr key={usr.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 bg-[#171717] text-[#F5F4F0] text-[11px] font-semibold flex items-center justify-center">
                            {usr.avatarInitials}
                          </span>
                          <span className="font-medium text-[#191919]">{usr.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#85817A]">{usr.email}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#191919]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#A99B89]" />
                          {ROLE_LABELS[usr.role]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#85817A] text-[12px]">{usr.lastLogin}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={usr.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {usr.id !== currentUser?.id ? (
                          <button
                            type="button"
                            onClick={() => toggleAdminUserStatus(usr.id)}
                            className="px-3 py-1.5 border border-[#E8E6E1] text-[10px] tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                          >
                            {usr.status === 'Active' ? 'Suspend' : 'Reactivate'}
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#85817A]">Current Session</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>

          {/* Role Permission Matrix */}
          <AdminCard className="p-6">
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
              AUTHORIZATION MATRIX
            </p>
            <h3 className="font-editorial text-xl text-[#191919] mt-1 mb-4">
              Role Capability Summary
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(Object.keys(ROLE_PERMISSIONS) as AdminRole[]).map((role) => (
                <div key={role} className="border border-[#E8E6E1] bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#191919]">
                    {ROLE_LABELS[role]}
                  </p>
                  <p className="text-[11px] text-[#A99B89] mt-0.5">
                    {ROLE_PERMISSIONS[role].length} permissions
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {ROLE_PERMISSIONS[role].slice(0, 8).map((perm) => (
                      <span
                        key={perm}
                        className="px-2 py-0.5 bg-[#FFFFFF] border border-[#E8E6E1] text-[10px] text-[#85817A]"
                      >
                        {perm.split(':')[0]}
                      </span>
                    ))}
                    {ROLE_PERMISSIONS[role].length > 8 && (
                      <span className="px-2 py-0.5 text-[10px] text-[#A99B89]">
                        +{ROLE_PERMISSIONS[role].length - 8} more
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      )}

      {/* Media Picker for Favicon */}
      <MediaPickerModal
        open={faviconPickerOpen}
        title="Select Store Favicon / Emblem"
        selectedUrl={faviconValue}
        onClose={() => setFaviconPickerOpen(false)}
        onSelect={(asset) => {
          storeForm.setValue('faviconUrl', asset.url);
          setFaviconPickerOpen(false);
        }}
      />

      {/* Add Admin User Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
          <div
            onClick={() => setUserModalOpen(false)}
            className="absolute inset-0 bg-[#171717]/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-md bg-[#FFFFFF] border border-[#E8E6E1] p-7">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#A99B89]">
                  TEAM GOVERNANCE
                </p>
                <h3 className="font-editorial text-2xl text-[#191919] mt-1">Invite Admin User</h3>
              </div>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="text-[#85817A] hover:text-[#191919] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAdminUser} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Rohan Kulkarni"
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Studio Email *
                </label>
                <input
                  required
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="rohan@encripted.in"
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Assigned Role *
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as AdminRole)}
                  className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px]"
                >
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="ADMIN">Admin</option>
                  <option value="CONTENT_MANAGER">Content Manager</option>
                  <option value="INVENTORY_MANAGER">Inventory Manager</option>
                </select>
              </div>
              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="px-4 py-2.5 border border-[#E8E6E1] text-[11px] tracking-[0.16em] uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
