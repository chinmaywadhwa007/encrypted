import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Smartphone, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const AppDownloadModal: React.FC = () => {
  const { isAppModalOpen, closeAppModal, showToast } = useStore();

  return (
    <AnimatePresence>
      {isAppModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAppModal}
            className="absolute inset-0 bg-[#111111]/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            style={{
              backgroundColor: 'var(--color-footer-bg)',
              color: 'var(--color-footer-text)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-card)',
            }}
            className="relative w-full max-w-md border p-8 z-10"
          >
            <button
              type="button"
              onClick={closeAppModal}
              aria-label="Close app download modal"
              className="absolute top-5 right-5 p-1 hover:opacity-60 cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <div
              style={{ color: 'var(--color-accent)' }}
              className="flex items-center gap-2.5 text-[10px] tracking-[0.26em] uppercase"
            >
              <Smartphone className="w-4 h-4" strokeWidth={1.5} />
              <span>ENCRIPTED MOBILE FLAGSHIP</span>
            </div>

            <h3 className="font-editorial text-3xl mt-3">
              Winter 2026 in Your Pocket
            </h3>
            <p
              style={{ color: 'var(--color-footer-muted)' }}
              className="text-[13px] mt-3 leading-relaxed"
            >
              Unlock app-exclusive colorways, instant restock notifications, and
              priority access to The Winter Edit before general release.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  showToast('App Store download link copied');
                  closeAppModal();
                }}
                style={{
                  backgroundColor: 'var(--color-footer-text)',
                  color: 'var(--color-footer-bg)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="py-3.5 text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-85 transition-opacity cursor-pointer"
              >
                IOS APP STORE
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Google Play download link copied');
                  closeAppModal();
                }}
                style={{
                  borderColor: 'var(--color-footer-muted)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="py-3.5 border text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-80 transition-opacity cursor-pointer"
              >
                GOOGLE PLAY
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
