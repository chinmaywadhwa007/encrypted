import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, Info, Loader2, X } from 'lucide-react';
import { evaluatePasswordStrength } from '../../services/customerAuthService';
import '../../styles/auth.css';

/* -------------------------------------------------------------------------- */
/* Brand Header                                                               */
/* -------------------------------------------------------------------------- */

interface AuthBrandHeaderProps {
  brandName: string;
  onClose?: () => void;
  compact?: boolean;
}

export const AuthBrandHeader: React.FC<AuthBrandHeaderProps> = ({
  brandName,
  onClose,
  compact = false,
}) => {
  return (
    <div
      style={{ borderBottomColor: 'var(--auth-border)' }}
      className={`flex items-center justify-between border-b ${
        compact ? 'pb-4 mb-5' : 'pb-5 mb-6'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          style={{ color: 'var(--auth-heading)' }}
          className="text-[16px] sm:text-[18px] font-bold tracking-[0.28em] uppercase select-none"
        >
          {brandName}
        </span>
        <span
          style={{ backgroundColor: 'var(--auth-border)' }}
          className="h-3.5 w-[1px] shrink-0"
          aria-hidden="true"
        />
        <span
          style={{ color: 'var(--auth-muted)' }}
          className="text-[9.5px] sm:text-[10px] font-medium tracking-[0.26em] uppercase truncate"
        >
          PRIVATE CLIENT
        </span>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication dialog"
          style={{
            color: 'var(--auth-heading)',
            borderColor: 'var(--auth-border)',
            borderRadius: 'var(--radius-button, 0px)',
          }}
          className="w-8 h-8 border inline-flex items-center justify-center hover:opacity-65 transition-opacity cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Status Alert Banner                                                        */
/* -------------------------------------------------------------------------- */

interface AuthStatusBannerProps {
  tone: 'error' | 'success' | 'info';
  message: string;
  detail?: string;
}

export const AuthStatusBanner: React.FC<AuthStatusBannerProps> = ({
  tone,
  message,
  detail,
}) => {
  const styles =
    tone === 'error'
      ? {
          backgroundColor: 'var(--auth-error-bg)',
          borderColor: 'var(--auth-error-border)',
          color: 'var(--auth-error)',
        }
      : tone === 'success'
        ? {
            backgroundColor: 'var(--auth-success-bg)',
            borderColor: 'var(--auth-success-border)',
            color: 'var(--auth-success)',
          }
        : {
            backgroundColor: 'var(--auth-surface-subtle)',
            borderColor: 'var(--auth-border)',
            color: 'var(--auth-heading)',
          };

  const Icon =
    tone === 'error' ? AlertCircle : tone === 'success' ? CheckCircle2 : Info;

  return (
    <motion.div
      role={tone === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      style={{
        ...styles,
        borderRadius: 'var(--radius-input, 0px)',
      }}
      className="border px-3.5 py-3 flex items-start gap-2.5 text-[12px] leading-relaxed"
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.65} />
      <div className="space-y-0.5">
        <p className="font-medium">{message}</p>
        {detail && <p className="text-[11px] opacity-85">{detail}</p>}
      </div>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* Text Input Field                                                           */
/* -------------------------------------------------------------------------- */

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  rightSlot?: React.ReactNode;
}

export const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ id, label, error, rightSlot, className = '', ...rest }, ref) => {
    const errorId = error ? `${id}-error` : undefined;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            style={{ color: 'var(--auth-muted)' }}
            className="block text-[10px] font-medium tracking-[0.2em] uppercase"
          >
            {label}
          </label>
          {rightSlot}
        </div>
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`auth-input px-3.5 py-2.5 sm:py-3 text-[13px] ${className}`}
          {...rest}
        />
        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              id={errorId}
              role="alert"
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              style={{ color: 'var(--auth-error)' }}
              className="text-[11px] leading-snug"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  },
);
AuthField.displayName = 'AuthField';

/* -------------------------------------------------------------------------- */
/* Password Field with Visibility Toggle                                      */
/* -------------------------------------------------------------------------- */

interface AuthPasswordFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
  error?: string;
  rightSlot?: React.ReactNode;
}

export const AuthPasswordField = React.forwardRef<HTMLInputElement, AuthPasswordFieldProps>(
  ({ id, label, error, rightSlot, className = '', ...rest }, ref) => {
    const [visible, setVisible] = useState(false);
    const errorId = error ? `${id}-error` : undefined;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            style={{ color: 'var(--auth-muted)' }}
            className="block text-[10px] font-medium tracking-[0.2em] uppercase"
          >
            {label}
          </label>
          {rightSlot}
        </div>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={visible ? 'text' : 'password'}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId}
            className={`auth-input pl-3.5 pr-11 py-2.5 sm:py-3 text-[13px] ${className}`}
            {...rest}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            style={{ color: 'var(--auth-muted)' }}
            className="absolute inset-y-0 right-0 px-3 inline-flex items-center justify-center hover:opacity-100 opacity-80 transition-opacity cursor-pointer"
          >
            {visible ? (
              <EyeOff className="w-4 h-4" strokeWidth={1.55} />
            ) : (
              <Eye className="w-4 h-4" strokeWidth={1.55} />
            )}
          </button>
        </div>
        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              id={errorId}
              role="alert"
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              style={{ color: 'var(--auth-error)' }}
              className="text-[11px] leading-snug"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  },
);
AuthPasswordField.displayName = 'AuthPasswordField';

/* -------------------------------------------------------------------------- */
/* Password Strength Indicator & Requirements                                 */
/* -------------------------------------------------------------------------- */

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const { score, label, checks } = evaluatePasswordStrength(password);

  const activeBarColor =
    score <= 1
      ? 'var(--auth-error)'
      : score === 2
        ? 'var(--auth-warn)'
        : score === 3
          ? 'var(--auth-accent)'
          : 'var(--auth-success)';

  return (
    <div
      style={{
        backgroundColor: 'var(--auth-surface-subtle)',
        borderColor: 'var(--auth-border)',
        borderRadius: 'var(--radius-input, 0px)',
      }}
      className="border p-3 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span
          style={{ color: 'var(--auth-muted)' }}
          className="text-[9.5px] font-medium tracking-[0.2em] uppercase"
        >
          Password Strength
        </span>
        <span
          style={{ color: password ? activeBarColor : 'var(--auth-muted)' }}
          className="text-[10px] font-semibold tracking-[0.14em] uppercase"
        >
          {label || 'Required'}
        </span>
      </div>

      {/* 4-segment hairline meter */}
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => {
          const filled = score >= segment;
          return (
            <div
              key={segment}
              style={{
                backgroundColor: filled ? activeBarColor : 'var(--auth-border)',
                opacity: filled ? 1 : 0.45,
              }}
              className="h-[2.5px] transition-all duration-300"
            />
          );
        })}
      </div>

      {/* Compact requirements grid */}
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 pt-0.5">
        {checks.map((item) => (
          <li
            key={item.id}
            style={{
              color: item.met ? 'var(--auth-heading)' : 'var(--auth-muted)',
            }}
            className="flex items-center gap-1.5 text-[11px] transition-colors"
          >
            <span
              style={{
                backgroundColor: item.met ? 'var(--auth-success)' : 'transparent',
                borderColor: item.met ? 'var(--auth-success)' : 'var(--auth-border)',
                color: '#FFFFFF',
              }}
              className="w-3.5 h-3.5 rounded-full border inline-flex items-center justify-center shrink-0 transition-colors"
            >
              {item.met && <Check className="w-2.5 h-2.5" strokeWidth={2.4} />}
            </span>
            <span className={item.met ? 'opacity-100' : 'opacity-80'}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Primary Submit & Google Auth Buttons                                       */
/* -------------------------------------------------------------------------- */

interface AuthSubmitButtonProps {
  label: string;
  loadingLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  type?: 'submit' | 'button';
  onClick?: () => void;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({
  label,
  loadingLabel = 'PLEASE WAIT...',
  isLoading = false,
  disabled = false,
  type = 'submit',
  onClick,
}) => {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      whileTap={disabled || isLoading ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.14 }}
      className="auth-btn-primary w-full py-3.5 px-5 text-[11px] font-medium tracking-[0.24em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
    >
      {isLoading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.8} />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </motion.button>
  );
};

interface GoogleAuthButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  onClick,
  isLoading = false,
  disabled = false,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      whileTap={disabled || isLoading ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.14 }}
      className="auth-btn-secondary w-full py-3 px-5 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.7} />
      ) : (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.48-1.69 4.34-5.27 4.34-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.1 14.69 3.2 12.17 3.2 7.21 3.2 3.2 7.22 3.2 12.2s4.01 9 8.97 9c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.33z"
          />
        </svg>
      )}
      <span>{isLoading ? 'CONNECTING GOOGLE...' : 'CONTINUE WITH GOOGLE'}</span>
    </motion.button>
  );
};

/* -------------------------------------------------------------------------- */
/* Honest Mock-Session Footnote                                               */
/* -------------------------------------------------------------------------- */

export const MockAuthNotice: React.FC = () => (
  <p
    style={{ color: 'var(--auth-muted)' }}
    className="text-[10.5px] leading-relaxed text-center opacity-80"
  >
    Preview client session — passwords are never stored in browser storage. Connect a backend
    identity provider for production persistence.
  </p>
);
