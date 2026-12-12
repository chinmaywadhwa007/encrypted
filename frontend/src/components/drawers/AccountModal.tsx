import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useAuthTheme } from '../auth/authTheme';
import { AuthBrandHeader } from '../auth/AuthFormPrimitives';
import {
  ForgotPasswordForm,
  RegisterForm,
  ResetPasswordForm,
  SignedInClientView,
  SignInForm,
} from '../auth/AuthForms';
import '../../styles/auth.css';

type AuthModalView = 'signin' | 'register' | 'forgot' | 'reset';

const VIEW_TRANSITION = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
};

export const AccountModal: React.FC = () => {
  const { isAccountOpen, closeAccount, showToast } = useStore();
  const { isAuthenticated, user } = useCustomerAuth();
  const { brandName, inlineVars } = useAuthTheme();

  const [view, setView] = useState<AuthModalView>('signin');
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [prefillEmail, setPrefillEmail] = useState<string>('');
  const [showMemberPanel, setShowMemberPanel] = useState<boolean>(isAuthenticated);

  // Sync panel state when modal opens or user signs out, while preserving in-progress success animations
  useEffect(() => {
    if (isAccountOpen) {
      setShowMemberPanel(isAuthenticated);
      if (!isAuthenticated) {
        setView('signin');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAccountOpen]);

  useEffect(() => {
    if (!isAuthenticated) {
      setShowMemberPanel(false);
    }
  }, [isAuthenticated]);

  // Close on Escape key & lock background scroll while open
  useEffect(() => {
    if (!isAccountOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAccount();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccountOpen, closeAccount]);

  const dedicatedRouteForView =
    view === 'register'
      ? '/register'
      : view === 'forgot'
        ? '/forgot-password'
        : view === 'reset'
          ? `/reset-password${resetToken ? `?token=${encodeURIComponent(resetToken)}` : ''}`
          : '/login';

  return (
    <AnimatePresence>
      {isAccountOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${brandName} Private Client Account`}
          style={inlineVars}
          className="auth-theme-scope fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-6"
        >
          {/* Subtle Architectural Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={closeAccount}
            aria-hidden="true"
            className="absolute inset-0 bg-[#14110E]/55 backdrop-blur-[3px]"
          />

          {/* Compact Desktop Modal (540px max) / Nearly Full-Screen Mobile Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="auth-surface relative z-10 w-full sm:max-w-[540px] min-h-[92dvh] sm:min-h-0 max-h-[96dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Subtle top hairline accent bar */}
            <div
              style={{ backgroundColor: 'var(--auth-primary)' }}
              className="h-[2px] w-full shrink-0 opacity-85"
              aria-hidden="true"
            />

            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-9 sm:py-8">
              <AuthBrandHeader brandName={brandName} onClose={closeAccount} compact />

              <AnimatePresence mode="wait" initial={false}>
                {showMemberPanel && isAuthenticated && user ? (
                  <motion.div key="modal-signed-in" {...VIEW_TRANSITION}>
                    <SignedInClientView
                      brandName={brandName}
                      inModal
                      onCloseModal={closeAccount}
                    />
                  </motion.div>
                ) : view === 'signin' ? (
                  <motion.div key="modal-signin" {...VIEW_TRANSITION}>
                    <SignInForm
                      brandName={brandName}
                      compact
                      prefillEmail={prefillEmail}
                      onSuccess={() => {
                        showToast(`Signed in to ${brandName} Private Client`);
                        setShowMemberPanel(true);
                        closeAccount();
                      }}
                      onSwitchToRegister={() => setView('register')}
                      onSwitchToForgot={() => setView('forgot')}
                    />
                  </motion.div>
                ) : view === 'register' ? (
                  <motion.div key="modal-register" {...VIEW_TRANSITION}>
                    <RegisterForm
                      brandName={brandName}
                      compact
                      onSuccess={() => {
                        showToast(`Welcome to ${brandName} Private Client`);
                        setShowMemberPanel(true);
                        closeAccount();
                      }}
                      onSwitchToSignIn={() => setView('signin')}
                    />
                  </motion.div>
                ) : view === 'forgot' ? (
                  <motion.div key="modal-forgot" {...VIEW_TRANSITION}>
                    <ForgotPasswordForm
                      compact
                      onBackToSignIn={() => setView('signin')}
                      onOpenResetWithToken={(token) => {
                        setResetToken(token);
                        setView('reset');
                      }}
                    />
                  </motion.div>
                ) : (
                  <motion.div key="modal-reset" {...VIEW_TRANSITION}>
                    <ResetPasswordForm
                      token={resetToken}
                      compact
                      onGoToSignIn={(email) => {
                        if (email) setPrefillEmail(email);
                        setView('signin');
                      }}
                      onRequestNewLink={() => setView('forgot')}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Subtle Full-Page Switcher Link (only when not viewing signed-in overview) */}
              {!(showMemberPanel && isAuthenticated) && (
                <div className="mt-4 flex justify-center">
                  <Link
                    to={dedicatedRouteForView}
                    onClick={closeAccount}
                    style={{ color: 'var(--auth-muted)' }}
                    className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase opacity-75 hover:opacity-100 transition-opacity"
                  >
                    <Maximize2 className="w-3 h-3" strokeWidth={1.5} />
                    <span>Open Full-Screen Client View</span>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
