import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PhoneCall } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { EscCloseButton } from '../product/EscCloseButton';

export const CallConciergeModal: React.FC = () => {
  const { isCallModalOpen, closeCallModal } = useStore();
  const { state } = useCms();

  const rawPhone = state.settings.contactPhone?.trim() || '+91 22 4890 2026';
  const telHref = `tel:${rawPhone.replace(/[^+\d]/g, '')}`;
  const heading =
    state.settings.conciergePopupHeading?.trim() || 'Speak With Our Private Client Desk';
  const message =
    state.settings.conciergePopupMessage?.trim() ||
    'Connect directly with our studio concierge for sizing guidance, garment availability, or priority order assistance.';
  const hours =
    state.settings.conciergeHours?.trim() || 'Mon – Sat · 10:00 AM – 8:00 PM IST';

  // Strictly freeze background page scrolling while the Call popup is active
  useEffect(() => {
    if (!isCallModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isCallModalOpen]);

  return (
    <AnimatePresence>
      {isCallModalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="call-concierge-title"
          aria-describedby="call-concierge-message"
        >
          {/* Screen-Freezing Backdrop (Blocks background clicks & scroll until Call or Close) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            aria-hidden="true"
            className="absolute inset-0 bg-[#120F0C]/80 backdrop-blur-[6px] touch-none select-none"
          />

          {/* Focused Call-Only Popup Card */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-card)',
            }}
            className="relative z-10 w-full max-w-[440px] border shadow-[0_32px_80px_rgba(18,15,12,0.48)] overflow-hidden"
          >
            {/* Top accent hairline */}
            <div
              style={{ backgroundColor: 'var(--color-accent)' }}
              className="h-[2.5px] w-full"
              aria-hidden="true"
            />

            {/* Top Utility Row */}
            <div
              style={{ borderBottomColor: 'var(--color-border)' }}
              className="px-6 py-4 border-b flex items-center justify-between gap-4"
            >
              <div
                style={{ color: 'var(--color-accent)' }}
                className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] uppercase"
              >
                <span
                  style={{ backgroundColor: 'var(--color-accent)' }}
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                />
                <span>{state.settings.logoText || 'ENCRIPTED'} CONCIERGE</span>
              </div>

              <EscCloseButton
                onClose={closeCallModal}
                enabled={isCallModalOpen}
                variant="light"
                label="Dismiss concierge call popup"
              />
            </div>

            {/* Body: Pop Message + Single Call Option */}
            <div className="px-6 sm:px-8 py-8 text-center">
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  color: 'var(--color-primary)',
                  borderColor: 'var(--color-border)',
                }}
                className="mx-auto w-14 h-14 rounded-full border flex items-center justify-center mb-5"
              >
                <PhoneCall className="w-5 h-5" strokeWidth={1.6} />
              </div>

              <h2
                id="call-concierge-title"
                style={{ color: 'var(--color-heading)' }}
                className="font-editorial text-3xl sm:text-[34px] font-light leading-[1.12]"
              >
                {heading}
              </h2>

              <p
                id="call-concierge-message"
                style={{ color: 'var(--color-text-muted)' }}
                className="mt-3.5 text-[13.5px] leading-relaxed font-light max-w-sm mx-auto"
              >
                {message}
              </p>

              {/* Direct Phone Readout */}
              <div
                style={{
                  backgroundColor: 'var(--color-background)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="mt-6 py-3 px-4 border inline-block"
              >
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[9px] tracking-[0.24em] uppercase"
                >
                  DIRECT CLIENT LINE
                </p>
                <p
                  style={{ color: 'var(--color-heading)' }}
                  className="mt-1 text-[17px] font-semibold tracking-[0.06em] tabular-nums"
                >
                  {rawPhone}
                </p>
              </div>

              {/* Primary & Only Action CTA: Direct Call */}
              <div className="mt-6">
                <a
                  href={telHref}
                  onClick={() => closeCallModal()}
                  className="sf-btn-primary w-full py-4 px-6 text-[11px] font-semibold tracking-[0.24em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" strokeWidth={1.7} />
                  <span>CALL NOW</span>
                </a>
              </div>

              <p
                style={{ color: 'var(--color-text-muted)' }}
                className="mt-4 text-[10px] tracking-[0.18em] uppercase"
              >
                {hours}
              </p>

              <button
                type="button"
                onClick={closeCallModal}
                style={{ color: 'var(--color-text-muted)' }}
                className="mt-4 text-[10px] font-medium tracking-[0.2em] uppercase underline underline-offset-4 hover:opacity-100 opacity-75 transition-opacity cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
