import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { customerAccountApi } from '../../services/customerAccountApi';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import type {
  CustomerAccountProfile,
  EmailVerificationChallenge,
} from '../../types/account';

const profileSchema = z.object({
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[+\d][\d\s-]{8,17}$/.test(val),
      'Enter a valid phone number (e.g. +91 98201 44210)',
    ),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const emailChangeRequestSchema = z.object({
  newEmail: z
    .string()
    .trim()
    .min(1, 'New email address is required')
    .email('Enter a valid email address'),
  currentPassword: z
    .string()
    .min(1, 'Current password is required to verify your identity'),
});

type EmailChangeRequestValues = z.infer<typeof emailChangeRequestSchema>;

const emailConfirmSchema = z.object({
  verificationCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

type EmailConfirmValues = z.infer<typeof emailConfirmSchema>;

interface AccountProfileSectionProps {
  profile: CustomerAccountProfile;
  onProfileUpdated: (next: CustomerAccountProfile) => void;
}

export const AccountProfileSection: React.FC<AccountProfileSectionProps> = ({
  profile,
  onProfileUpdated,
}) => {
  const { updateSessionProfile } = useCustomerAuth();
  const [profileStatus, setProfileStatus] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailChallenge, setEmailChallenge] = useState<EmailVerificationChallenge | null>(null);
  const [emailStatus, setEmailStatus] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
    },
  });

  useEffect(() => {
    reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
    });
  }, [profile, reset]);

  const emailRequestForm = useForm<EmailChangeRequestValues>({
    resolver: zodResolver(emailChangeRequestSchema),
    defaultValues: { newEmail: '', currentPassword: '' },
  });

  const emailConfirmForm = useForm<EmailConfirmValues>({
    resolver: zodResolver(emailConfirmSchema),
    defaultValues: { verificationCode: '' },
  });

  const handleSaveProfile = async (values: ProfileFormValues) => {
    setProfileStatus(null);
    const res = await customerAccountApi.updateProfile(profile.customerId, values);
    if (!res.ok || !res.data) {
      setProfileStatus({
        tone: 'error',
        message: res.error ?? 'Could not save profile changes.',
      });
      return;
    }

    onProfileUpdated(res.data);
    updateSessionProfile({
      firstName: res.data.firstName,
      lastName: res.data.lastName,
    });
    setProfileStatus({
      tone: 'success',
      message: 'Your personal information has been saved.',
    });
  };

  const handleRequestEmailVerification = async (values: EmailChangeRequestValues) => {
    setEmailStatus(null);
    const res = await customerAccountApi.requestEmailVerification(profile.customerId, values);
    if (!res.ok || !res.data) {
      setEmailStatus({
        tone: 'error',
        message: res.error ?? 'Unable to start email verification.',
      });
      return;
    }
    setEmailChallenge(res.data);
    emailConfirmForm.reset({ verificationCode: '' });
  };

  const handleConfirmEmailChange = async (values: EmailConfirmValues) => {
    if (!emailChallenge) return;
    setEmailStatus(null);
    const res = await customerAccountApi.confirmEmailChange(profile.customerId, {
      challengeId: emailChallenge.challengeId,
      verificationCode: values.verificationCode,
    });
    if (!res.ok || !res.data) {
      setEmailStatus({
        tone: 'error',
        message: res.error ?? 'Verification failed. Check your code and try again.',
      });
      return;
    }

    onProfileUpdated(res.data);
    updateSessionProfile({ email: res.data.email });
    setEmailChallenge(null);
    setEmailModalOpen(false);
    emailRequestForm.reset({ newEmail: '', currentPassword: '' });
    setEmailStatus({
      tone: 'success',
      message: `Verified email updated to ${res.data.email}.`,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div style={{ borderBottomColor: 'var(--color-border)' }} className="pb-5 border-b">
        <p
          style={{ color: 'var(--color-accent)' }}
          className="text-[10px] font-medium tracking-[0.26em] uppercase"
        >
          IDENTITY &amp; CONTACT
        </p>
        <h1
          style={{ color: 'var(--color-heading)' }}
          className="font-editorial text-3xl sm:text-4xl mt-1.5"
        >
          Personal Information
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
          Keep your Private Client details and verified contact channels current.
        </p>
      </div>

      {/* Membership Metadata Strip */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[12px]"
      >
        <div>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[10px] tracking-[0.2em] uppercase"
          >
            Client Tier
          </p>
          <p style={{ color: 'var(--color-heading)' }} className="font-medium mt-1">
            {profile.tier}
          </p>
        </div>
        <div>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[10px] tracking-[0.2em] uppercase"
          >
            Member Since
          </p>
          <p style={{ color: 'var(--color-heading)' }} className="font-medium mt-1">
            {profile.joinedAt}
          </p>
        </div>
        <div>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[10px] tracking-[0.2em] uppercase"
          >
            Sign-In Method
          </p>
          <p style={{ color: 'var(--color-heading)' }} className="font-medium mt-1 capitalize">
            {profile.provider === 'google' ? 'Google Private Access' : 'Email & Password'}
          </p>
        </div>
      </div>

      {/* Profile Details Form */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div
          style={{ borderBottomColor: 'var(--color-border)' }}
          className="pb-3.5 border-b flex items-center justify-between gap-3"
        >
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Profile Details
          </h2>
          <span style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
            Last updated: {profile.updatedAt}
          </span>
        </div>

        <AnimatePresence>
          {profileStatus && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role={profileStatus.tone === 'error' ? 'alert' : 'status'}
              style={{
                borderColor:
                  profileStatus.tone === 'error' ? '#D6A4A0' : 'var(--color-border)',
                backgroundColor:
                  profileStatus.tone === 'error' ? 'rgba(180,56,46,0.1)' : 'var(--color-surface-alt)',
                color: profileStatus.tone === 'error' ? '#9B2E26' : 'var(--color-heading)',
              }}
              className="border px-4 py-3 text-[12.5px] flex items-center gap-2.5"
            >
              {profileStatus.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{profileStatus.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit(handleSaveProfile)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="account-first-name"
                style={{ color: 'var(--color-text-muted)' }}
                className="block text-[10px] font-medium tracking-[0.2em] uppercase"
              >
                First Name *
              </label>
              <input
                id="account-first-name"
                type="text"
                className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                {...register('firstName')}
              />
              {errors.firstName && (
                <p role="alert" className="text-[11px] text-[#9B2E26]">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="account-last-name"
                style={{ color: 'var(--color-text-muted)' }}
                className="block text-[10px] font-medium tracking-[0.2em] uppercase"
              >
                Last Name *
              </label>
              <input
                id="account-last-name"
                type="text"
                className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                {...register('lastName')}
              />
              {errors.lastName && (
                <p role="alert" className="text-[11px] text-[#9B2E26]">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5 max-w-md">
            <label
              htmlFor="account-phone"
              style={{ color: 'var(--color-text-muted)' }}
              className="block text-[10px] font-medium tracking-[0.2em] uppercase"
            >
              Phone Number
            </label>
            <input
              id="account-phone"
              type="tel"
              placeholder="+91 98201 44210"
              className="sf-input w-full px-3.5 py-2.5 text-[13px]"
              {...register('phone')}
            />
            {errors.phone && (
              <p role="alert" className="text-[11px] text-[#9B2E26]">
                {errors.phone.message}
              </p>
            )}
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
              Used strictly for express courier coordination and delivery alerts.
            </p>
          </div>

          <div className="pt-1 flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="sf-btn-primary px-6 py-3 text-[11px] font-medium tracking-[0.22em] uppercase inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
            {isDirty && (
              <button
                type="button"
                onClick={() => reset()}
                className="sf-btn-outline px-4 py-3 text-[10.5px] font-medium tracking-[0.18em] uppercase cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Verified Email Management */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Mail
                style={{ color: 'var(--color-accent)' }}
                className="w-4 h-4"
                strokeWidth={1.6}
              />
              <h2
                style={{ color: 'var(--color-heading)' }}
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              >
                Verified Email Address
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span style={{ color: 'var(--color-heading)' }} className="text-[14px] font-medium">
                {profile.email}
              </span>
              {profile.emailVerified && (
                <span
                  style={{
                    backgroundColor: 'var(--color-surface-alt)',
                    color: 'var(--color-heading)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.16em] uppercase border"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] pt-0.5">
              Changing your email requires identity confirmation and a single-use verification code sent to the new address.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEmailModalOpen((prev) => !prev);
              setEmailChallenge(null);
              setEmailStatus(null);
            }}
            className="sf-btn-outline px-4 py-2.5 text-[10.5px] font-medium tracking-[0.18em] uppercase cursor-pointer"
          >
            {emailModalOpen ? 'Close' : 'Update Email'}
          </button>
        </div>

        <AnimatePresence>
          {emailStatus && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role={emailStatus.tone === 'error' ? 'alert' : 'status'}
              style={{
                borderColor: emailStatus.tone === 'error' ? '#D6A4A0' : 'var(--color-border)',
                backgroundColor:
                  emailStatus.tone === 'error' ? 'rgba(180,56,46,0.1)' : 'var(--color-surface-alt)',
                color: emailStatus.tone === 'error' ? '#9B2E26' : 'var(--color-heading)',
              }}
              className="border px-4 py-3 text-[12.5px] flex items-center gap-2.5"
            >
              {emailStatus.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{emailStatus.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {emailModalOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              style={{ borderTopColor: 'var(--color-border)' }}
              className="overflow-hidden border-t pt-5"
            >
              {!emailChallenge ? (
                <form
                  onSubmit={emailRequestForm.handleSubmit(handleRequestEmailVerification)}
                  noValidate
                  className="space-y-4 max-w-lg"
                >
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[11px] font-semibold tracking-[0.18em] uppercase"
                  >
                    Step 1 of 2 — Verify Identity &amp; New Email
                  </p>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="account-new-email"
                      style={{ color: 'var(--color-text-muted)' }}
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                    >
                      New Email Address *
                    </label>
                    <input
                      id="account-new-email"
                      type="email"
                      placeholder="new.address@domain.com"
                      className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                      {...emailRequestForm.register('newEmail')}
                    />
                    {emailRequestForm.formState.errors.newEmail && (
                      <p role="alert" className="text-[11px] text-[#9B2E26]">
                        {emailRequestForm.formState.errors.newEmail.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="account-email-current-pw"
                      style={{ color: 'var(--color-text-muted)' }}
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                    >
                      Current Password *
                    </label>
                    <div className="relative">
                      <input
                        id="account-email-current-pw"
                        type={showCurrentPassword ? 'text' : 'password'}
                        placeholder="Confirm your current password"
                        className="sf-input w-full pl-3.5 pr-10 py-2.5 text-[13px]"
                        {...emailRequestForm.register('currentPassword')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword((v) => !v)}
                        aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 px-3 inline-flex items-center opacity-70 hover:opacity-100 cursor-pointer"
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {emailRequestForm.formState.errors.currentPassword && (
                      <p role="alert" className="text-[11px] text-[#9B2E26]">
                        {emailRequestForm.formState.errors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={emailRequestForm.formState.isSubmitting}
                    className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2 cursor-pointer"
                  >
                    {emailRequestForm.formState.isSubmitting && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Send Verification Code</span>
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={emailConfirmForm.handleSubmit(handleConfirmEmailChange)}
                  noValidate
                  className="space-y-4 max-w-lg"
                >
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[11px] font-semibold tracking-[0.18em] uppercase"
                  >
                    Step 2 of 2 — Confirm Verification Code
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[12.5px]">
                    Enter the 6-digit verification code prepared for{' '}
                    <strong style={{ color: 'var(--color-heading)' }}>
                      {emailChallenge.newEmail}
                    </strong>{' '}
                    (expires in {emailChallenge.expiresInMinutes} min).
                  </p>

                  {emailChallenge.previewCode && (
                    <div
                      style={{
                        backgroundColor: 'var(--color-surface-alt)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="border px-4 py-3 text-[11.5px] space-y-1"
                    >
                      <p
                        style={{ color: 'var(--color-heading)' }}
                        className="font-semibold tracking-[0.14em] uppercase text-[10px]"
                      >
                        Local Preview Mode (POST /api/v1/account/email/request-verification)
                      </p>
                      <p style={{ color: 'var(--color-text-muted)' }}>
                        No email delivery server is attached yet. Simulated 6-digit code:{' '}
                        <strong
                          style={{ color: 'var(--color-heading)' }}
                          className="font-mono tracking-[0.2em]"
                        >
                          {emailChallenge.previewCode}
                        </strong>
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="account-email-otp"
                      style={{ color: 'var(--color-text-muted)' }}
                      className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                    >
                      6-Digit Verification Code *
                    </label>
                    <input
                      id="account-email-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="000000"
                      className="sf-input w-48 px-3.5 py-2.5 text-[15px] font-mono tracking-[0.3em]"
                      {...emailConfirmForm.register('verificationCode')}
                    />
                    {emailConfirmForm.formState.errors.verificationCode && (
                      <p role="alert" className="text-[11px] text-[#9B2E26]">
                        {emailConfirmForm.formState.errors.verificationCode.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={emailConfirmForm.formState.isSubmitting}
                      className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2 cursor-pointer"
                    >
                      {emailConfirmForm.formState.isSubmitting && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>Verify &amp; Update Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmailChallenge(null)}
                      className="sf-btn-outline px-4 py-2.5 text-[10.5px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
