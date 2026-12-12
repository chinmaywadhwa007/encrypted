import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Monitor,
  Moon,
  Shield,
  Sun,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useTheme } from '../../context/ThemeContext';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { customerAccountApi } from '../../services/customerAccountApi';
import { evaluatePasswordStrength } from '../../services/customerAuthService';
import { PasswordStrengthMeter } from '../../components/auth/AuthFormPrimitives';
import { useAuthTheme } from '../../components/auth/authTheme';
import type {
  CustomerAccountSettings,
  CustomerAppearancePreference,
} from '../../types/account';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .refine(
        (val) => evaluatePasswordStrength(val).score >= 3,
        'Include uppercase, lowercase, and a number or special character',
      ),
    confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'Passwords do not match',
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

interface AccountSettingsSectionProps {
  customerId: string;
  customerEmail: string;
  settings: CustomerAccountSettings;
  onSettingsUpdated: (next: CustomerAccountSettings) => void;
}

const DEFAULT_INTERESTS = [
  'Outerwear',
  'Knitwear',
  'Cashmere & Merino',
  'Monochrome Essentials',
  'Tailored Coats',
  'Winter Accessories',
];

export const AccountSettingsSection: React.FC<AccountSettingsSectionProps> = ({
  customerId,
  customerEmail,
  settings,
  onSettingsUpdated,
}) => {
  const { state } = useCms();
  const { workspace, customerAppearance, setCustomerAppearance } = useTheme();
  const { signOut } = useCustomerAuth();
  const { inlineVars } = useAuthTheme();

  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [passwordBanner, setPasswordBanner] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  const [prefsBanner, setPrefsBanner] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [exportingData, setExportingData] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteAck, setDeleteAck] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const watchedNewPassword = passwordForm.watch('newPassword') ?? '';

  const interestOptions = useMemo(() => {
    const categoryNames = state.categories.filter((c) => c.visible).map((c) => c.name);
    return Array.from(new Set([...categoryNames, ...DEFAULT_INTERESTS]));
  }, [state.categories]);

  const handleAppearanceChange = async (pref: CustomerAppearancePreference) => {
    // Applies ONLY to this customer's personal browsing view — never overwrites Admin global theme
    setCustomerAppearance(pref);
    const res = await customerAccountApi.updateSettings(customerId, { appearance: pref });
    if (res.ok && res.data) {
      onSettingsUpdated(res.data);
    }
  };

  const handlePasswordSubmit = async (values: ChangePasswordValues) => {
    setPasswordBanner(null);
    const res = await customerAccountApi.changePassword(customerId, customerEmail, {
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
    if (!res.ok) {
      setPasswordBanner({
        tone: 'error',
        message: res.error ?? 'Could not change password.',
      });
      return;
    }
    passwordForm.reset();
    setPasswordBanner({
      tone: 'success',
      message:
        res.source === 'backend-api'
          ? 'Your password has been updated securely.'
          : 'Password updated for your current preview session (raw passwords are never stored in browser storage).',
    });
  };

  const updatePartialSettings = async (
    patch: Partial<Omit<CustomerAccountSettings, 'updatedAt'>>,
    successMsg: string,
  ) => {
    setPrefsBanner(null);
    setSavingPrefs(true);
    const res = await customerAccountApi.updateSettings(customerId, patch);
    setSavingPrefs(false);
    if (!res.ok || !res.data) {
      setPrefsBanner({
        tone: 'error',
        message: res.error ?? 'Unable to save settings.',
      });
      return;
    }
    onSettingsUpdated(res.data);
    setPrefsBanner({ tone: 'success', message: successMsg });
  };

  const toggleInterest = (interest: string) => {
    const exists = settings.shoppingInterests.includes(interest);
    const next = exists
      ? settings.shoppingInterests.filter((item) => item !== interest)
      : [...settings.shoppingInterests, interest];
    void updatePartialSettings({ shoppingInterests: next }, 'Shopping interests saved.');
  };

  const handleRequestDataExport = async () => {
    setExportingData(true);
    setPrefsBanner(null);
    const res = await customerAccountApi.requestDataExport(customerId);
    setExportingData(false);
    if (!res.ok || !res.data) {
      setPrefsBanner({
        tone: 'error',
        message: res.error ?? 'Could not request data export.',
      });
      return;
    }
    onSettingsUpdated({
      ...settings,
      privacy: {
        ...settings.privacy,
        lastExportRequestedAt: res.data.requestedAt,
      },
    });
    setPrefsBanner({
      tone: 'success',
      message: 'Personal data export request recorded.',
    });
  };

  const handleRequestDeletion = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    if (!deleteAck) {
      setDeleteError('Please confirm that you understand this deletion request.');
      return;
    }
    setDeleteBusy(true);
    const res = await customerAccountApi.requestAccountDeletion(customerId, {
      confirmationText: deleteConfirmText,
      reason: deleteReason,
    });
    setDeleteBusy(false);

    if (!res.ok || !res.data) {
      setDeleteError(res.error ?? 'Unable to submit deletion request.');
      return;
    }

    onSettingsUpdated({ ...settings, deletionRequest: res.data });
    setDeleteOpen(false);
    setDeleteConfirmText('');
    setDeleteReason('');
    setDeleteAck(false);
  };

  const handleCancelDeletion = async () => {
    setDeleteBusy(true);
    const res = await customerAccountApi.cancelAccountDeletion(customerId);
    setDeleteBusy(false);
    if (res.ok && res.data) {
      onSettingsUpdated({ ...settings, deletionRequest: res.data });
    }
  };

  const appearanceOptions: {
    id: CustomerAppearancePreference;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{
      className?: string;
      strokeWidth?: number;
      style?: React.CSSProperties;
    }>;
  }[] = [
    {
      id: 'store',
      title: 'Follow Store Theme',
      subtitle: `Matches ENCRIPTED global theme (${workspace.publishedTheme.name})`,
      icon: Monitor,
    },
    {
      id: 'light',
      title: 'Light',
      subtitle: 'Crisp warm ivory surface for daytime browsing',
      icon: Sun,
    },
    {
      id: 'dark',
      title: 'Dark',
      subtitle: 'After-hours obsidian canvas for low-light comfort',
      icon: Moon,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div style={{ borderBottomColor: 'var(--color-border)' }} className="pb-5 border-b">
        <p
          style={{ color: 'var(--color-accent)' }}
          className="text-[10px] font-medium tracking-[0.26em] uppercase"
        >
          PREFERENCES &amp; SECURITY
        </p>
        <h1
          style={{ color: 'var(--color-heading)' }}
          className="font-editorial text-3xl sm:text-4xl mt-1.5"
        >
          Account Settings
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
          Personalize your browsing appearance, communications, wardrobe interests, password, and privacy controls.
        </p>
      </div>

      <AnimatePresence>
        {prefsBanner && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role={prefsBanner.tone === 'error' ? 'alert' : 'status'}
            style={{
              borderColor:
                prefsBanner.tone === 'error' ? '#D6A4A0' : 'var(--color-border)',
              backgroundColor:
                prefsBanner.tone === 'error' ? 'rgba(180,56,46,0.1)' : 'var(--color-surface-alt)',
              color: prefsBanner.tone === 'error' ? '#9B2E26' : 'var(--color-heading)',
            }}
            className="border px-4 py-3 text-[12.5px] flex items-center gap-2.5"
          >
            {prefsBanner.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{prefsBanner.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Personal Appearance Preference (Requirement 7) */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              style={{ color: 'var(--color-heading)' }}
              className="text-[11px] font-semibold tracking-[0.22em] uppercase"
            >
              Appearance Preference
            </h2>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-1">
              Choose how ENCRIPTED appears on your screen. This personal setting never overwrites the store&apos;s global theme.
            </p>
          </div>
          <span
            style={{
              backgroundColor: 'var(--color-surface-alt)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-heading)',
            }}
            className="border px-2.5 py-1 text-[9.5px] font-medium tracking-[0.18em] uppercase"
          >
            Personal View Only
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {appearanceOptions.map((option) => {
            const Icon = option.icon;
            const active = customerAppearance === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => void handleAppearanceChange(option.id)}
                style={{
                  backgroundColor: active ? 'var(--color-surface-alt)' : 'transparent',
                  borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border p-4 text-left space-y-2.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    style={{ color: 'var(--color-heading)' }}
                    className="w-4 h-4"
                    strokeWidth={1.6}
                  />
                  {active && (
                    <span
                      style={{
                        backgroundColor: 'var(--color-btn-bg)',
                        color: 'var(--color-btn-text)',
                      }}
                      className="w-5 h-5 inline-flex items-center justify-center"
                    >
                      <Check className="w-3 h-3" strokeWidth={2.2} />
                    </span>
                  )}
                </div>
                <div>
                  <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                    {option.title}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] mt-0.5 leading-snug">
                    {option.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Change Password */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center gap-2">
          <Lock style={{ color: 'var(--color-accent)' }} className="w-4 h-4" strokeWidth={1.6} />
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Change Password
          </h2>
        </div>

        <AnimatePresence>
          {passwordBanner && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role={passwordBanner.tone === 'error' ? 'alert' : 'status'}
              style={{
                borderColor:
                  passwordBanner.tone === 'error' ? '#D6A4A0' : 'var(--color-border)',
                backgroundColor:
                  passwordBanner.tone === 'error'
                    ? 'rgba(180,56,46,0.1)'
                    : 'var(--color-surface-alt)',
                color: passwordBanner.tone === 'error' ? '#9B2E26' : 'var(--color-heading)',
              }}
              className="border px-4 py-3 text-[12.5px] flex items-center gap-2.5"
            >
              {passwordBanner.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{passwordBanner.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
          noValidate
          className="space-y-4 max-w-lg"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="settings-current-pw"
              style={{ color: 'var(--color-text-muted)' }}
              className="block text-[10px] font-medium tracking-[0.2em] uppercase"
            >
              Current Password *
            </label>
            <div className="relative">
              <input
                id="settings-current-pw"
                type={showCurrentPw ? 'text' : 'password'}
                autoComplete="current-password"
                className="sf-input w-full pl-3.5 pr-10 py-2.5 text-[13px]"
                {...passwordForm.register('currentPassword')}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((v) => !v)}
                aria-label={showCurrentPw ? 'Hide current password' : 'Show current password'}
                className="absolute inset-y-0 right-0 px-3 inline-flex items-center opacity-70 hover:opacity-100 cursor-pointer"
              >
                {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordForm.formState.errors.currentPassword && (
              <p role="alert" className="text-[11px] text-[#9B2E26]">
                {passwordForm.formState.errors.currentPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-new-pw"
              style={{ color: 'var(--color-text-muted)' }}
              className="block text-[10px] font-medium tracking-[0.2em] uppercase"
            >
              New Password *
            </label>
            <div className="relative">
              <input
                id="settings-new-pw"
                type={showNewPw ? 'text' : 'password'}
                autoComplete="new-password"
                className="sf-input w-full pl-3.5 pr-10 py-2.5 text-[13px]"
                {...passwordForm.register('newPassword')}
              />
              <button
                type="button"
                onClick={() => setShowNewPw((v) => !v)}
                aria-label={showNewPw ? 'Hide new password' : 'Show new password'}
                className="absolute inset-y-0 right-0 px-3 inline-flex items-center opacity-70 hover:opacity-100 cursor-pointer"
              >
                {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordForm.formState.errors.newPassword && (
              <p role="alert" className="text-[11px] text-[#9B2E26]">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <div style={inlineVars} className="auth-theme-scope">
            <PasswordStrengthMeter password={watchedNewPassword} />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-confirm-pw"
              style={{ color: 'var(--color-text-muted)' }}
              className="block text-[10px] font-medium tracking-[0.2em] uppercase"
            >
              Confirm New Password *
            </label>
            <div className="relative">
              <input
                id="settings-confirm-pw"
                type={showConfirmPw ? 'text' : 'password'}
                autoComplete="new-password"
                className="sf-input w-full pl-3.5 pr-10 py-2.5 text-[13px]"
                {...passwordForm.register('confirmNewPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((v) => !v)}
                aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute inset-y-0 right-0 px-3 inline-flex items-center opacity-70 hover:opacity-100 cursor-pointer"
              >
                {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordForm.formState.errors.confirmNewPassword && (
              <p role="alert" className="text-[11px] text-[#9B2E26]">
                {passwordForm.formState.errors.confirmNewPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={passwordForm.formState.isSubmitting}
            className="sf-btn-primary px-6 py-3 text-[10.5px] font-medium tracking-[0.22em] uppercase inline-flex items-center gap-2 cursor-pointer"
          >
            {passwordForm.formState.isSubmitting && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            )}
            <span>Update Password</span>
          </button>
        </form>
      </section>

      {/* 3. Email Notifications */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2
              style={{ color: 'var(--color-heading)' }}
              className="text-[11px] font-semibold tracking-[0.22em] uppercase"
            >
              Email Notification Preferences
            </h2>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-1">
              Control dispatches sent to {customerEmail}.
            </p>
          </div>
          {savingPrefs && <Loader2 className="w-4 h-4 animate-spin opacity-60" />}
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
          {(
            [
              {
                key: 'orderUpdates',
                title: 'Order & Delivery Dispatches',
                desc: 'Confirmation receipts, courier dispatch alerts, and doorstep updates.',
              },
              {
                key: 'newArrivals',
                title: 'New Arrivals & Capsule Releases',
                desc: 'Early notice when limited Winter 2026 wool & cashmere silhouettes arrive.',
              },
              {
                key: 'privateSales',
                title: 'Private Client Access & Invitations',
                desc: 'Exclusive seasonal archives, member pricing, and studio appointments.',
              },
              {
                key: 'editorialStories',
                title: 'Editorial Lookbooks & Craft Journal',
                desc: 'Curated seasonal styling stories and textile provenance essays.',
              },
              {
                key: 'smsDeliveryAlerts',
                title: 'SMS Express Courier Alerts',
                desc: 'Out-for-delivery SMS notifications on your verified phone number.',
              },
            ] as const
          ).map((item) => {
            const checked = settings.notifications[item.key];
            return (
              <label
                key={item.key}
                style={{ borderColor: 'var(--color-border)' }}
                className="py-3.5 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                    {item.title}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] mt-0.5">
                    {item.desc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    void updatePartialSettings(
                      {
                        notifications: {
                          ...settings.notifications,
                          [item.key]: e.target.checked,
                        },
                      },
                      'Notification preferences saved.',
                    )
                  }
                  className="w-4 h-4 shrink-0 accent-[var(--color-primary)] cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* 4. Shopping Interests & Fit */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div>
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Shopping Interests
          </h2>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-1">
            Tailor your Private Client recommendations and lookbook edits.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {interestOptions.map((interest) => {
            const selected = settings.shoppingInterests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                style={{
                  backgroundColor: selected ? 'var(--color-btn-bg)' : 'transparent',
                  color: selected ? 'var(--color-btn-text)' : 'var(--color-heading)',
                  borderColor: selected ? 'var(--color-btn-bg)' : 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="border px-3.5 py-2 text-[10.5px] font-medium tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                {interest}
              </button>
            );
          })}
        </div>

        <div style={{ borderTopColor: 'var(--color-border)' }} className="pt-4 border-t space-y-2">
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[10px] font-semibold tracking-[0.2em] uppercase"
          >
            Preferred Silhouette Fit
          </p>
          <div className="flex flex-wrap gap-2">
            {(['Relaxed', 'Tailored', 'Oversized'] as const).map((fit) => {
              const active = settings.preferredFit === fit;
              return (
                <button
                  key={fit}
                  type="button"
                  onClick={() =>
                    void updatePartialSettings({ preferredFit: fit }, `Preferred fit updated to ${fit}.`)
                  }
                  style={{
                    backgroundColor: active ? 'var(--color-surface-alt)' : 'transparent',
                    borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                    color: 'var(--color-heading)',
                  }}
                  className="border px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
                >
                  {fit}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Privacy Preferences */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Shield style={{ color: 'var(--color-accent)' }} className="w-4 h-4" strokeWidth={1.6} />
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Privacy Preferences
          </h2>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
          {(
            [
              {
                key: 'personalizedRecommendations',
                title: 'Personalized Wardrobe Curation',
                desc: 'Use your saved wishlist and interests to highlight relevant winter garments.',
              },
              {
                key: 'browsingAnalytics',
                title: 'Storefront Experience Analytics',
                desc: 'Allow anonymized browsing metrics to improve site performance and sizing guides.',
              },
              {
                key: 'thirdPartyMarketing',
                title: 'Third-Party Partner Marketing',
                desc: 'Share hashed audience signals with external luxury media partners.',
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              style={{ borderColor: 'var(--color-border)' }}
              className="py-3.5 flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                  {item.title}
                </p>
                <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] mt-0.5">
                  {item.desc}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.privacy[item.key]}
                onChange={(e) =>
                  void updatePartialSettings(
                    {
                      privacy: {
                        ...settings.privacy,
                        [item.key]: e.target.checked,
                      },
                    },
                    'Privacy preferences updated.',
                  )
                }
                className="w-4 h-4 shrink-0 accent-[var(--color-primary)] cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div
          style={{ borderTopColor: 'var(--color-border)' }}
          className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
        >
          <div className="text-[12px]">
            <p style={{ color: 'var(--color-heading)' }} className="font-medium">
              Personal Data Archive
            </p>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px]">
              {settings.privacy.lastExportRequestedAt
                ? `Last requested on ${settings.privacy.lastExportRequestedAt}`
                : 'Request a portable archive of your profile, addresses, and order history.'}
            </p>
          </div>
          <button
            type="button"
            disabled={exportingData}
            onClick={handleRequestDataExport}
            className="sf-btn-outline px-4 py-2 text-[10px] font-medium tracking-[0.18em] uppercase inline-flex items-center gap-2 cursor-pointer"
          >
            {exportingData ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Request Data Export</span>
          </button>
        </div>
      </section>

      {/* 6. Delete Account Request */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: '#D6A4A0',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#9B2E26]">
              <AlertTriangle className="w-4 h-4" strokeWidth={1.6} />
              <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase">
                Delete Account Request
              </h2>
            </div>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[12.5px] max-w-xl">
              Submit a formal request to permanently erase your Private Client profile, saved addresses, and preferences after a 14-day security grace period.
            </p>
          </div>

          {!settings.deletionRequest.requested && (
            <button
              type="button"
              onClick={() => {
                setDeleteOpen((v) => !v);
                setDeleteError(null);
              }}
              className="px-4 py-2.5 border border-[#9B2E26] text-[#9B2E26] text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#9B2E26] hover:text-white transition-colors cursor-pointer"
            >
              {deleteOpen ? 'Cancel' : 'Request Account Deletion'}
            </button>
          )}
        </div>

        {settings.deletionRequest.requested ? (
          <div
            style={{ backgroundColor: 'rgba(180,56,46,0.08)', borderColor: '#D6A4A0' }}
            className="border p-4 space-y-3 text-[12.5px]"
          >
            <p className="font-semibold text-[#9B2E26]">
              Account deletion request pending (scheduled for {settings.deletionRequest.scheduledFor})
            </p>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Submitted on {settings.deletionRequest.requestedAt}. In production this triggers{' '}
              <code className="font-mono text-[11px]">POST /api/v1/account/delete-request</code>{' '}
              for compliance review while preserving statutory tax invoices.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={handleCancelDeletion}
                className="sf-btn-primary px-4 py-2 text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
              >
                Withdraw Deletion Request
              </button>
              <button
                type="button"
                onClick={signOut}
                className="sf-btn-outline px-4 py-2 text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
              >
                Sign Out Now
              </button>
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {deleteOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleRequestDeletion}
                style={{ borderTopColor: 'var(--color-border)' }}
                className="overflow-hidden border-t pt-4 space-y-4 max-w-lg"
              >
                {deleteError && (
                  <p role="alert" className="text-[12px] text-[#9B2E26]">
                    {deleteError}
                  </p>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="delete-reason"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Reason (Optional)
                  </label>
                  <input
                    id="delete-reason"
                    type="text"
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="Let our concierge know how we could improve..."
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="delete-confirm"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Type DELETE to Confirm *
                  </label>
                  <input
                    id="delete-confirm"
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE"
                    className="sf-input w-48 px-3.5 py-2.5 text-[13px] font-mono uppercase"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-[12px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deleteAck}
                    onChange={(e) => setDeleteAck(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-[#9B2E26]"
                  />
                  <span style={{ color: 'var(--color-text-muted)' }}>
                    I understand my Private Client profile, wishlist, and address book will be permanently removed after the 14-day grace period.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={deleteBusy}
                  className="px-5 py-2.5 bg-[#9B2E26] text-white text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2 hover:opacity-90 cursor-pointer"
                >
                  {deleteBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Submit Deletion Request</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        )}
      </section>
    </div>
  );
};
