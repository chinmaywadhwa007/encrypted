import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  LogOut,
  Mail,
  Package,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import {
  DEMO_CLIENT_EMAIL,
  DEMO_CLIENT_PASSCODE_HINT,
  evaluatePasswordStrength,
} from '../../services/customerAuthService';
import {
  AuthField,
  AuthPasswordField,
  AuthStatusBanner,
  AuthSubmitButton,
  GoogleAuthButton,
  MockAuthNotice,
  PasswordStrengthMeter,
} from './AuthFormPrimitives';

/* -------------------------------------------------------------------------- */
/* Zod Schemas                                                                */
/* -------------------------------------------------------------------------- */

const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean(),
});

type SignInFormValues = z.infer<typeof signInSchema>;

const passwordStrengthRule = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine(
    (val) => evaluatePasswordStrength(val).score >= 3,
    'Include uppercase, lowercase, and a number or special character',
  );

const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, 'First name must be at least 2 characters'),
    lastName: z
      .string()
      .trim()
      .min(2, 'Last name must be at least 2 characters'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required')
      .email('Enter a valid email address'),
    password: passwordStrengthRule,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z
      .boolean()
      .refine((v) => v === true, 'Please accept the Terms of Service and Privacy Policy'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Enter a valid registered email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const resetPasswordSchema = z
  .object({
    newPassword: passwordStrengthRule,
    confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'Passwords do not match',
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

/* -------------------------------------------------------------------------- */
/* 1. SIGN-IN FORM                                                            */
/* -------------------------------------------------------------------------- */

export interface SignInFormProps {
  brandName: string;
  compact?: boolean;
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
  onSwitchToForgot?: () => void;
  registerHref?: string;
  forgotHref?: string;
  prefillEmail?: string;
}

export const SignInForm: React.FC<SignInFormProps> = ({
  brandName,
  compact = false,
  onSuccess,
  onSwitchToRegister,
  onSwitchToForgot,
  registerHref = '/register',
  forgotHref = '/forgot-password',
  prefillEmail = '',
}) => {
  const { signIn, signInWithGoogle } = useCustomerAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [successName, setSuccessName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: prefillEmail,
      password: '',
      rememberMe: true,
    },
  });

  useEffect(() => {
    if (prefillEmail) {
      setValue('email', prefillEmail);
    }
  }, [prefillEmail, setValue]);

  const onSubmit = async (values: SignInFormValues) => {
    setFormError(null);
    const res = await signIn(values);
    if (!res.ok) {
      setFormError(res.error ?? 'Unable to sign in. Please verify your credentials.');
      if (res.field === 'email' || res.field === 'password') {
        setError(res.field, { message: res.error });
      }
      return;
    }

    setSuccessName(res.data?.user.firstName || 'Private Client');
    if (onSuccess) {
      window.setTimeout(() => {
        onSuccess();
      }, 900);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const res = await signInWithGoogle();
    setGoogleLoading(false);

    if (!res.ok) {
      setFormError(res.error ?? 'Google sign-in could not be completed.');
      return;
    }
    setSuccessName(res.data?.user.firstName || 'Private Client');
    if (onSuccess) {
      window.setTimeout(() => {
        onSuccess();
      }, 850);
    }
  };

  const fillDemoAccount = () => {
    setFormError(null);
    setValue('email', DEMO_CLIENT_EMAIL, { shouldValidate: true });
    setValue('password', DEMO_CLIENT_PASSCODE_HINT, { shouldValidate: true });
  };

  if (successName) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="py-8 text-center space-y-4"
      >
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: 'var(--auth-btn-bg)',
            color: 'var(--auth-btn-text)',
            borderRadius: 'var(--radius-button, 0px)',
          }}
          className="w-12 h-12 mx-auto flex items-center justify-center"
        >
          <Check className="w-5 h-5" strokeWidth={1.8} />
        </motion.div>
        <div className="space-y-1.5">
          <p
            style={{ color: 'var(--auth-muted)' }}
            className="text-[10px] tracking-[0.26em] uppercase"
          >
            PRIVATE CLIENT ACCESS GRANTED
          </p>
          <h2
            style={{ color: 'var(--auth-heading)' }}
            className="auth-serif text-3xl leading-tight"
          >
            Welcome back, {successName}
          </h2>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[12.5px]">
            Preparing your {brandName} wardrobe experience…
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Editorial Heading Stack */}
      <div className="space-y-1">
        <p
          style={{ color: 'var(--auth-muted)' }}
          className="text-[10.5px] font-medium tracking-[0.24em] uppercase"
        >
          Welcome Back
        </p>
        <h2
          style={{ color: 'var(--auth-heading)' }}
          className={`auth-serif leading-[1.12] tracking-[-0.01em] ${
            compact ? 'text-[28px] sm:text-[32px]' : 'text-[32px] sm:text-[38px]'
          }`}
        >
          Sign in to {brandName}
        </h2>
        <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed pt-0.5">
          Your wardrobe, your world. Welcome back.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {formError && <AuthStatusBanner key="signin-err" tone="error" message={formError} />}
      </AnimatePresence>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthField
          id="auth-signin-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="client@encripted.in"
          error={errors.email?.message}
          disabled={isSubmitting || googleLoading}
          {...register('email')}
        />

        <AuthPasswordField
          id="auth-signin-password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          disabled={isSubmitting || googleLoading}
          {...register('password')}
        />

        {/* Remember Me + Forgot Password Row */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label
            htmlFor="auth-remember-me"
            className="inline-flex items-center gap-2.5 cursor-pointer select-none"
          >
            <input
              id="auth-remember-me"
              type="checkbox"
              className="auth-checkbox"
              disabled={isSubmitting || googleLoading}
              {...register('rememberMe')}
            />
            <span style={{ color: 'var(--auth-text)' }} className="text-[12px]">
              Remember me
            </span>
          </label>

          {onSwitchToForgot ? (
            <button
              type="button"
              onClick={onSwitchToForgot}
              style={{ color: 'var(--auth-muted)' }}
              className="auth-link text-[11.5px] underline underline-offset-4 cursor-pointer"
            >
              Forgot password?
            </button>
          ) : (
            <Link
              to={forgotHref}
              style={{ color: 'var(--auth-muted)' }}
              className="auth-link text-[11.5px] underline underline-offset-4"
            >
              Forgot password?
            </Link>
          )}
        </div>

        <div className="pt-1 space-y-3">
          <AuthSubmitButton
            label="SIGN IN"
            loadingLabel="SIGNING IN..."
            isLoading={isSubmitting}
            disabled={googleLoading}
          />

          {/* Refined Hairline Divider */}
          <div className="relative flex items-center py-0.5" aria-hidden="true">
            <div style={{ backgroundColor: 'var(--auth-border)' }} className="flex-1 h-[1px]" />
            <span
              style={{ color: 'var(--auth-muted)' }}
              className="px-3 text-[9.5px] tracking-[0.24em] uppercase"
            >
              OR
            </span>
            <div style={{ backgroundColor: 'var(--auth-border)' }} className="flex-1 h-[1px]" />
          </div>

          <GoogleAuthButton
            onClick={handleGoogleSignIn}
            isLoading={googleLoading}
            disabled={isSubmitting}
          />
        </div>
      </form>

      {/* Subtle Demo Access Helper */}
      <div
        style={{
          backgroundColor: 'var(--auth-surface-subtle)',
          borderColor: 'var(--auth-border)',
          borderRadius: 'var(--radius-input, 0px)',
        }}
        className="border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
      >
        <span style={{ color: 'var(--auth-muted)' }}>
          Demo account:{' '}
          <strong style={{ color: 'var(--auth-heading)' }} className="font-medium">
            {DEMO_CLIENT_EMAIL}
          </strong>
        </span>
        <button
          type="button"
          onClick={fillDemoAccount}
          style={{ color: 'var(--auth-primary)' }}
          className="text-[10px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-75 cursor-pointer"
        >
          Fill Demo Credentials
        </button>
      </div>

      {/* Bottom Switch CTA */}
      <div
        style={{ borderTopColor: 'var(--auth-border)' }}
        className="pt-4 border-t text-center space-y-3"
      >
        <div className="text-[11px] tracking-[0.16em] uppercase">
          <span style={{ color: 'var(--auth-muted)' }}>NEW TO {brandName}? </span>
          {onSwitchToRegister ? (
            <button
              type="button"
              onClick={onSwitchToRegister}
              style={{ color: 'var(--auth-heading)' }}
              className="auth-link font-semibold underline underline-offset-4 cursor-pointer"
            >
              CREATE AN ACCOUNT
            </button>
          ) : (
            <Link
              to={registerHref}
              style={{ color: 'var(--auth-heading)' }}
              className="auth-link font-semibold underline underline-offset-4"
            >
              CREATE AN ACCOUNT
            </Link>
          )}
        </div>
        <MockAuthNotice />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. CREATE ACCOUNT FORM                                                     */
/* -------------------------------------------------------------------------- */

export interface RegisterFormProps {
  brandName: string;
  compact?: boolean;
  onSuccess?: () => void;
  onSwitchToSignIn?: () => void;
  signInHref?: string;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  brandName,
  compact = false,
  onSuccess,
  onSwitchToSignIn,
  signInHref = '/login',
}) => {
  const { registerAccount } = useCustomerAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<{ firstName: string; email: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const watchedPassword = watch('password') ?? '';

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);
    const res = await registerAccount({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Could not create your account. Please try again.');
      if (res.field === 'email') {
        setError('email', { message: res.error });
      }
      return;
    }

    setCreatedUser({
      firstName: values.firstName.trim(),
      email: values.email.trim(),
    });

    if (onSuccess) {
      window.setTimeout(() => {
        onSuccess();
      }, 1150);
    }
  };

  if (createdUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="py-7 text-center space-y-5"
      >
        <motion.div
          initial={{ scale: 0.78, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: 'var(--auth-btn-bg)',
            color: 'var(--auth-btn-text)',
            borderRadius: 'var(--radius-button, 0px)',
          }}
          className="w-12 h-12 mx-auto flex items-center justify-center"
        >
          <Sparkles className="w-5 h-5" strokeWidth={1.6} />
        </motion.div>

        <div className="space-y-1.5">
          <p
            style={{ color: 'var(--auth-muted)' }}
            className="text-[10px] tracking-[0.26em] uppercase"
          >
            PRIVATE CLIENT MEMBERSHIP CREATED
          </p>
          <h2
            style={{ color: 'var(--auth-heading)' }}
            className="auth-serif text-3xl leading-tight"
          >
            Welcome to {brandName}, {createdUser.firstName}
          </h2>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[12.5px] max-w-sm mx-auto">
            Your private client profile for <strong style={{ color: 'var(--auth-heading)' }}>{createdUser.email}</strong> is now active.
          </p>
        </div>

        <AuthStatusBanner
          tone="success"
          message="Your account is ready."
          detail="Complimentary express shipping and Winter 2026 private archive privileges are now enabled."
        />
      </motion.div>
    );
  }

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="space-y-1">
        <p
          style={{ color: 'var(--auth-muted)' }}
          className="text-[10.5px] font-medium tracking-[0.24em] uppercase"
        >
          Private Client Registration
        </p>
        <h2
          style={{ color: 'var(--auth-heading)' }}
          className={`auth-serif leading-[1.12] tracking-[-0.01em] ${
            compact ? 'text-[27px] sm:text-[31px]' : 'text-[32px] sm:text-[38px]'
          }`}
        >
          Join the {brandName} World
        </h2>
        <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed pt-0.5">
          Create your private client account and discover a more personal shopping experience.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {formError && <AuthStatusBanner key="reg-err" tone="error" message={formError} />}
      </AnimatePresence>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <AuthField
            id="auth-reg-first-name"
            label="First Name"
            type="text"
            autoComplete="given-name"
            placeholder="Aarav"
            error={errors.firstName?.message}
            disabled={isSubmitting}
            {...register('firstName')}
          />
          <AuthField
            id="auth-reg-last-name"
            label="Last Name"
            type="text"
            autoComplete="family-name"
            placeholder="Mehta"
            error={errors.lastName?.message}
            disabled={isSubmitting}
            {...register('lastName')}
          />
        </div>

        <AuthField
          id="auth-reg-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="name@domain.com"
          error={errors.email?.message}
          disabled={isSubmitting}
          {...register('email')}
        />

        <AuthPasswordField
          id="auth-reg-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          error={errors.password?.message}
          disabled={isSubmitting}
          {...register('password')}
        />

        <PasswordStrengthMeter password={watchedPassword} />

        <AuthPasswordField
          id="auth-reg-confirm-password"
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          disabled={isSubmitting}
          {...register('confirmPassword')}
        />

        {/* Terms & Privacy Acceptance */}
        <div className="space-y-1 pt-0.5">
          <label
            htmlFor="auth-reg-terms"
            className="flex items-start gap-2.5 cursor-pointer select-none"
          >
            <input
              id="auth-reg-terms"
              type="checkbox"
              className="auth-checkbox mt-0.5"
              disabled={isSubmitting}
              {...register('acceptTerms')}
            />
            <span
              style={{ color: 'var(--auth-muted)' }}
              className="text-[11.5px] leading-relaxed"
            >
              I agree to the{' '}
              <Link
                to="/help"
                style={{ color: 'var(--auth-heading)' }}
                className="underline underline-offset-4 hover:opacity-75"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                to="/help"
                style={{ color: 'var(--auth-heading)' }}
                className="underline underline-offset-4 hover:opacity-75"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms && (
            <p role="alert" style={{ color: 'var(--auth-error)' }} className="text-[11px]">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <div className="pt-1">
          <AuthSubmitButton
            label="CREATE ACCOUNT"
            loadingLabel="CREATING ACCOUNT..."
            isLoading={isSubmitting}
          />
        </div>
      </form>

      <div
        style={{ borderTopColor: 'var(--auth-border)' }}
        className="pt-4 border-t text-center space-y-3"
      >
        <div className="text-[11px] tracking-[0.16em] uppercase">
          <span style={{ color: 'var(--auth-muted)' }}>ALREADY A MEMBER? </span>
          {onSwitchToSignIn ? (
            <button
              type="button"
              onClick={onSwitchToSignIn}
              style={{ color: 'var(--auth-heading)' }}
              className="auth-link font-semibold underline underline-offset-4 cursor-pointer"
            >
              SIGN IN
            </button>
          ) : (
            <Link
              to={signInHref}
              style={{ color: 'var(--auth-heading)' }}
              className="auth-link font-semibold underline underline-offset-4"
            >
              SIGN IN
            </Link>
          )}
        </div>
        <MockAuthNotice />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. FORGOT PASSWORD FORM                                                    */
/* -------------------------------------------------------------------------- */

export interface ForgotPasswordFormProps {
  compact?: boolean;
  onBackToSignIn?: () => void;
  onOpenResetWithToken?: (token: string) => void;
  signInHref?: string;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  compact = false,
  onBackToSignIn,
  onOpenResetWithToken,
  signInHref = '/login',
}) => {
  const { requestPasswordReset } = useCustomerAuth();
  const [sentInfo, setSentInfo] = useState<{
    email: string;
    previewToken: string;
    expiresInMinutes: number;
  } | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [resentConfirmation, setResentConfirmation] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    const res = await requestPasswordReset(values.email);
    if (res.ok && res.data) {
      setSentInfo(res.data);
      setResendCooldown(30);
      setResentConfirmation(false);
    }
  };

  const handleResend = async () => {
    if (!sentInfo || resendCooldown > 0 || resending) return;
    setResending(true);
    const res = await requestPasswordReset(sentInfo.email);
    setResending(false);
    if (res.ok && res.data) {
      setSentInfo(res.data);
      setResendCooldown(30);
      setResentConfirmation(true);
    }
  };

  if (sentInfo) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5"
      >
        <div className="space-y-2">
          <div
            style={{
              backgroundColor: 'var(--auth-surface-subtle)',
              borderColor: 'var(--auth-border)',
              color: 'var(--auth-primary)',
              borderRadius: 'var(--radius-button, 0px)',
            }}
            className="w-11 h-11 border flex items-center justify-center mb-3"
          >
            <Mail className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <p
            style={{ color: 'var(--auth-muted)' }}
            className="text-[10px] tracking-[0.24em] uppercase"
          >
            RECOVERY INSTRUCTIONS PREPARED
          </p>
          <h2
            style={{ color: 'var(--auth-heading)' }}
            className="auth-serif text-[30px] sm:text-[34px] leading-tight"
          >
            Check Your Inbox
          </h2>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed">
            If an account exists for{' '}
            <strong style={{ color: 'var(--auth-heading)' }} className="font-medium">
              {sentInfo.email}
            </strong>
            , a password reset link valid for {sentInfo.expiresInMinutes} minutes has been prepared.
          </p>
        </div>

        <AnimatePresence>
          {resentConfirmation && (
            <AuthStatusBanner
              tone="success"
              message="A fresh recovery link has been issued."
              detail="Any previous link for this email has been replaced."
            />
          )}
        </AnimatePresence>

        {/* Honest Preview Mode Link so User Can Complete Reset Flow Without Email Server */}
        <div
          style={{
            backgroundColor: 'var(--auth-surface-subtle)',
            borderColor: 'var(--auth-border)',
            borderRadius: 'var(--radius-input, 0px)',
          }}
          className="border p-4 space-y-2.5"
        >
          <p
            style={{ color: 'var(--auth-heading)' }}
            className="text-[10px] font-semibold tracking-[0.2em] uppercase"
          >
            Preview Mode — Simulated Reset Link
          </p>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[11.5px] leading-relaxed">
            No outbound email server is connected in this demo. Open the generated reset link below
            to preview the password reset screen directly.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {onOpenResetWithToken ? (
              <button
                type="button"
                onClick={() => onOpenResetWithToken(sentInfo.previewToken)}
                className="auth-btn-primary px-4 py-2 text-[10px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open Reset Screen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to={`/reset-password?token=${encodeURIComponent(sentInfo.previewToken)}`}
                className="auth-btn-primary px-4 py-2 text-[10px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-1.5"
              >
                <span>Open Reset Screen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}

            {onOpenResetWithToken ? (
              <button
                type="button"
                onClick={() => onOpenResetWithToken('expired')}
                style={{ color: 'var(--auth-muted)' }}
                className="text-[10.5px] underline underline-offset-4 hover:opacity-75 cursor-pointer"
              >
                Preview expired state
              </button>
            ) : (
              <Link
                to="/reset-password?token=expired"
                style={{ color: 'var(--auth-muted)' }}
                className="text-[10.5px] underline underline-offset-4 hover:opacity-75"
              >
                Preview expired state
              </Link>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0 || resending}
            className="auth-btn-secondary px-4 py-2.5 text-[10.5px] font-medium tracking-[0.18em] uppercase inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
            <span>
              {resending
                ? 'RESENDING...'
                : resendCooldown > 0
                  ? `RESEND EMAIL (${resendCooldown}s)`
                  : 'RESEND EMAIL'}
            </span>
          </button>

          {onBackToSignIn ? (
            <button
              type="button"
              onClick={onBackToSignIn}
              style={{ color: 'var(--auth-heading)' }}
              className="auth-link inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          ) : (
            <Link
              to={signInHref}
              style={{ color: 'var(--auth-heading)' }}
              className="auth-link inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] uppercase"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="space-y-1.5">
        <p
          style={{ color: 'var(--auth-muted)' }}
          className="text-[10.5px] font-medium tracking-[0.24em] uppercase"
        >
          Account Recovery
        </p>
        <h2
          style={{ color: 'var(--auth-heading)' }}
          className={`auth-serif leading-[1.12] tracking-[-0.01em] ${
            compact ? 'text-[27px] sm:text-[31px]' : 'text-[32px] sm:text-[38px]'
          }`}
        >
          Forgot Your Password?
        </h2>
        <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed pt-0.5">
          Enter your registered email address and we&apos;ll help you regain access to your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthField
          id="auth-forgot-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="client@encripted.in"
          error={errors.email?.message}
          disabled={isSubmitting}
          {...register('email')}
        />

        <div className="pt-1">
          <AuthSubmitButton
            label="SEND RESET LINK"
            loadingLabel="SENDING RESET LINK..."
            isLoading={isSubmitting}
          />
        </div>
      </form>

      <div
        style={{ borderTopColor: 'var(--auth-border)' }}
        className="pt-4 border-t text-center space-y-3"
      >
        {onBackToSignIn ? (
          <button
            type="button"
            onClick={onBackToSignIn}
            style={{ color: 'var(--auth-heading)' }}
            className="auth-link inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] uppercase cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </button>
        ) : (
          <Link
            to={signInHref}
            style={{ color: 'var(--auth-heading)' }}
            className="auth-link inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] uppercase"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        )}
        <MockAuthNotice />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. RESET PASSWORD FORM                                                     */
/* -------------------------------------------------------------------------- */

export interface ResetPasswordFormProps {
  token?: string | null;
  compact?: boolean;
  onGoToSignIn?: (email?: string) => void;
  onRequestNewLink?: () => void;
  signInHref?: string;
  forgotHref?: string;
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  token,
  compact = false,
  onGoToSignIn,
  onRequestNewLink,
  signInHref = '/login',
  forgotHref = '/forgot-password',
}) => {
  const { validateResetToken, resetPassword } = useCustomerAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [resetCompleteEmail, setResetCompleteEmail] = useState<string | null>(null);

  const tokenCheck = validateResetToken(token);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const watchedNewPassword = watch('newPassword') ?? '';

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setFormError(null);
    if (!token) {
      setFormError('This password reset link is invalid.');
      return;
    }

    const res = await resetPassword({
      token,
      newPassword: values.newPassword,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Could not update your password. Request a new link.');
      return;
    }

    setResetCompleteEmail(res.data?.email ?? tokenCheck.email ?? '');
  };

  // Success confirmation state
  if (resetCompleteEmail !== null) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5 py-2"
      >
        <div className="space-y-2 text-center">
          <motion.div
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'var(--auth-btn-bg)',
              color: 'var(--auth-btn-text)',
              borderRadius: 'var(--radius-button, 0px)',
            }}
            className="w-12 h-12 mx-auto flex items-center justify-center mb-3"
          >
            <Check className="w-5 h-5" strokeWidth={1.8} />
          </motion.div>
          <p
            style={{ color: 'var(--auth-muted)' }}
            className="text-[10px] tracking-[0.26em] uppercase"
          >
            PASSWORD UPDATED
          </p>
          <h2
            style={{ color: 'var(--auth-heading)' }}
            className="auth-serif text-[30px] sm:text-[34px] leading-tight"
          >
            Your Password Has Been Reset
          </h2>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed">
            You can now sign in with your new credentials
            {resetCompleteEmail ? ` for ${resetCompleteEmail}` : ''}.
          </p>
        </div>

        {onGoToSignIn ? (
          <AuthSubmitButton
            type="button"
            label="PROCEED TO SIGN IN"
            onClick={() => onGoToSignIn(resetCompleteEmail || undefined)}
          />
        ) : (
          <Link
            to={signInHref}
            className="auth-btn-primary w-full py-3.5 px-5 text-[11px] font-medium tracking-[0.24em] uppercase inline-flex items-center justify-center"
          >
            PROCEED TO SIGN IN
          </Link>
        )}
      </motion.div>
    );
  }

  // Expired or invalid reset link state
  if (tokenCheck.status !== 'valid') {
    const isExpired = tokenCheck.status === 'expired';
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5"
      >
        <div className="space-y-2">
          <div
            style={{
              backgroundColor: 'var(--auth-error-bg)',
              borderColor: 'var(--auth-error-border)',
              color: 'var(--auth-error)',
              borderRadius: 'var(--radius-button, 0px)',
            }}
            className="w-11 h-11 border flex items-center justify-center mb-3"
          >
            {isExpired ? (
              <Clock className="w-5 h-5" strokeWidth={1.55} />
            ) : (
              <ShieldAlert className="w-5 h-5" strokeWidth={1.55} />
            )}
          </div>
          <p
            style={{ color: 'var(--auth-error)' }}
            className="text-[10px] font-semibold tracking-[0.24em] uppercase"
          >
            {isExpired ? 'RESET LINK EXPIRED' : 'INVALID RECOVERY LINK'}
          </p>
          <h2
            style={{ color: 'var(--auth-heading)' }}
            className="auth-serif text-[29px] sm:text-[34px] leading-tight"
          >
            {isExpired ? 'This Reset Link Has Expired' : 'We Couldn’t Verify This Link'}
          </h2>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed">
            {isExpired
              ? 'For your account security, password reset links remain active for 15 minutes and can only be used once. Request a fresh link to continue.'
              : 'The password recovery link appears incomplete, expired, or previously used. Please request a new reset email.'}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          {onRequestNewLink ? (
            <AuthSubmitButton
              type="button"
              label="REQUEST NEW RESET LINK"
              onClick={onRequestNewLink}
            />
          ) : (
            <Link
              to={forgotHref}
              className="auth-btn-primary w-full py-3.5 px-5 text-[11px] font-medium tracking-[0.24em] uppercase inline-flex items-center justify-center"
            >
              REQUEST NEW RESET LINK
            </Link>
          )}

          {onGoToSignIn ? (
            <button
              type="button"
              onClick={() => onGoToSignIn()}
              className="auth-btn-secondary w-full py-3 px-5 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>RETURN TO SIGN IN</span>
            </button>
          ) : (
            <Link
              to={signInHref}
              className="auth-btn-secondary w-full py-3 px-5 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>RETURN TO SIGN IN</span>
            </Link>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="space-y-1.5">
        <p
          style={{ color: 'var(--auth-muted)' }}
          className="text-[10.5px] font-medium tracking-[0.24em] uppercase"
        >
          Account Security
        </p>
        <h2
          style={{ color: 'var(--auth-heading)' }}
          className={`auth-serif leading-[1.12] tracking-[-0.01em] ${
            compact ? 'text-[27px] sm:text-[31px]' : 'text-[32px] sm:text-[38px]'
          }`}
        >
          Set a New Password
        </h2>
        <p style={{ color: 'var(--auth-muted)' }} className="text-[13px] leading-relaxed pt-0.5">
          {tokenCheck.email
            ? `Create a new private client password for ${tokenCheck.email}.`
            : 'Choose a strong new password to restore access to your account.'}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {formError && <AuthStatusBanner key="reset-err" tone="error" message={formError} />}
      </AnimatePresence>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthPasswordField
          id="auth-reset-new-password"
          label="New Password"
          autoComplete="new-password"
          placeholder="Enter a strong new password"
          error={errors.newPassword?.message}
          disabled={isSubmitting}
          {...register('newPassword')}
        />

        <PasswordStrengthMeter password={watchedNewPassword} />

        <AuthPasswordField
          id="auth-reset-confirm-password"
          label="Confirm New Password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          error={errors.confirmNewPassword?.message}
          disabled={isSubmitting}
          {...register('confirmNewPassword')}
        />

        <div className="pt-1">
          <AuthSubmitButton
            label="UPDATE PASSWORD"
            loadingLabel="UPDATING PASSWORD..."
            isLoading={isSubmitting}
          />
        </div>
      </form>

      <div
        style={{ borderTopColor: 'var(--auth-border)' }}
        className="pt-4 border-t text-center space-y-3"
      >
        {onGoToSignIn ? (
          <button
            type="button"
            onClick={() => onGoToSignIn()}
            style={{ color: 'var(--auth-heading)' }}
            className="auth-link inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] uppercase cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </button>
        ) : (
          <Link
            to={signInHref}
            style={{ color: 'var(--auth-heading)' }}
            className="auth-link inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] uppercase"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        )}
        <MockAuthNotice />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. SIGNED-IN PRIVATE CLIENT VIEW                                           */
/* -------------------------------------------------------------------------- */

export interface SignedInClientViewProps {
  brandName: string;
  inModal?: boolean;
  onCloseModal?: () => void;
}

export const SignedInClientView: React.FC<SignedInClientViewProps> = ({
  brandName,
  inModal = false,
  onCloseModal,
}) => {
  const { user, signOut } = useCustomerAuth();
  if (!user) return null;

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0) || ''}`.toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Client Identity Row */}
      <div className="flex items-center gap-4">
        <div
          style={{
            backgroundColor: 'var(--auth-btn-bg)',
            color: 'var(--auth-btn-text)',
            borderRadius: 'var(--radius-button, 0px)',
          }}
          className="w-12 h-12 shrink-0 flex items-center justify-center text-[13px] font-semibold tracking-[0.16em]"
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p
            style={{ color: 'var(--auth-muted)' }}
            className="text-[10px] tracking-[0.24em] uppercase"
          >
            {user.tier} · {user.provider === 'google' ? 'Google Access' : 'Active Session'}
          </p>
          <h2
            style={{ color: 'var(--auth-heading)' }}
            className="auth-serif text-[28px] sm:text-[32px] leading-tight truncate"
          >
            Welcome, {user.firstName}
          </h2>
          <p style={{ color: 'var(--auth-muted)' }} className="text-[12px] truncate">
            {user.email}
          </p>
        </div>
      </div>

      {/* Private Client Privileges Card */}
      <div
        style={{
          backgroundColor: 'var(--auth-surface-subtle)',
          borderColor: 'var(--auth-border)',
          borderRadius: 'var(--radius-card, 0px)',
        }}
        className="border p-4 sm:p-5 space-y-2.5 text-[12.5px]"
      >
        <p
          style={{ color: 'var(--auth-heading)' }}
          className="text-[10px] font-semibold tracking-[0.22em] uppercase"
        >
          WINTER 2026 MEMBER PRIVILEGES
        </p>
        <ul style={{ color: 'var(--auth-text)' }} className="space-y-1.5 opacity-90">
          <li className="flex items-center gap-2">
            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--auth-primary)' }} />
            <span>Complimentary express air delivery across India</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--auth-primary)' }} />
            <span>Early private access to seasonal capsule drops</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--auth-primary)' }} />
            <span>
              Private code <strong className="font-semibold">WINTER2026</strong> (10% off your bag)
            </span>
          </li>
        </ul>
      </div>

      {/* Quick Destinations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Link
          to="/track-order"
          onClick={onCloseModal}
          className="auth-btn-secondary px-4 py-3 text-[10.5px] font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2"
        >
          <Package className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Track Orders</span>
        </Link>
        {inModal ? (
          <Link
            to="/account"
            onClick={onCloseModal}
            className="auth-btn-secondary px-4 py-3 text-[10.5px] font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2"
          >
            <span>Client Profile</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} />
          </Link>
        ) : (
          <Link
            to="/shop"
            className="auth-btn-primary px-4 py-3 text-[10.5px] font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2"
          >
            <span>Explore {brandName}</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </Link>
        )}
      </div>

      {/* Sign Out Action */}
      <div style={{ borderTopColor: 'var(--auth-border)' }} className="pt-4 border-t space-y-3">
        <button
          type="button"
          onClick={signOut}
          className="auth-btn-secondary w-full py-3 px-4 text-[11px] font-medium tracking-[0.22em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>SIGN OUT</span>
        </button>
        <MockAuthNotice />
      </div>
    </motion.div>
  );
};
