import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const ToastBanner: React.FC = () => {
  const { toastMessage, openCart } = useStore();
  const isBagToast = Boolean(toastMessage?.toLowerCase().includes('bag'));

  return (
    <AnimatePresence>
      {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'var(--color-footer-bg)',
              color: 'var(--color-footer-text)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-card)',
            }}
            className="fixed bottom-6 right-6 z-50 px-5 py-3.5 border shadow-[0_16px_40px_rgba(0,0,0,0.28)] flex items-center gap-4 text-[11px] tracking-[0.16em] uppercase"
          >
            <span>{toastMessage}</span>
            {isBagToast && (
              <button
                type="button"
                onClick={openCart}
                style={{ borderLeftColor: 'var(--color-border)' }}
                className="inline-flex items-center gap-1.5 pl-4 border-l font-semibold hover:opacity-80 cursor-pointer shrink-0"
              >
                <span>View Bag</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            )}
          </motion.div>
      )}
    </AnimatePresence>
  );
};
