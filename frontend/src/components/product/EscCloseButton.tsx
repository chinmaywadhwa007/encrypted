import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface EscCloseButtonProps {
  onClose: () => void;
  enabled?: boolean;
  variant?: 'light' | 'dark';
  label?: string;
}

export const EscCloseButton: React.FC<EscCloseButtonProps> = ({
  onClose,
  enabled = true,
  variant = 'light',
  label = 'Close modal',
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const closingRef = useRef(false);

  const triggerAnimatedClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setIsPressed(true);
    window.setTimeout(() => {
      onClose();
      // Reset after exit completes in case component stays mounted
      window.setTimeout(() => {
        setIsPressed(false);
        closingRef.current = false;
      }, 220);
    }, 175);
  }, [onClose]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerAnimatedClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, triggerAnimatedClose]);

  const isDark = variant === 'dark';

  return (
    <motion.button
      type="button"
      onClick={triggerAnimatedClose}
      aria-label={`${label} (Esc)`}
      initial={{ opacity: 0, y: -4 }}
      animate={{
        opacity: 1,
        y: isPressed ? 2 : 0,
        scale: isPressed ? 0.94 : 1,
      }}
      whileHover={{ y: -0.5 }}
      whileTap={{ y: 2, scale: 0.94 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      style={
        isDark
          ? undefined
          : {
              backgroundColor: isPressed ? 'var(--color-primary)' : 'var(--color-background)',
              color: isPressed ? 'var(--color-btn-text)' : 'var(--color-heading)',
              borderColor: isPressed ? 'var(--color-primary)' : 'var(--color-border)',
            }
      }
      className={`group relative inline-flex items-center gap-2 px-2.5 h-8 border text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors duration-200 cursor-pointer select-none ${
        isDark
          ? isPressed
            ? 'bg-[#F5F0E8] text-[#302923] border-[#F5F0E8] shadow-none'
            : 'bg-[#302923] text-[#F5F0E8] border-[#F5F0E8]/25 shadow-[0_2px_0_rgba(245,240,232,0.18)] hover:bg-[#F5F0E8] hover:text-[#302923] hover:border-[#F5F0E8]'
          : isPressed
            ? 'shadow-none'
            : 'shadow-[0_2px_0_rgba(48,41,35,0.14)] hover:opacity-80'
      }`}
    >
      {/* Subtle keycap press ring pulse when Escape triggers */}
      {isPressed && (
        <motion.span
          initial={{ scale: 0.95, opacity: 0.7 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          style={isDark ? undefined : { borderColor: 'var(--color-primary)' }}
          className={`pointer-events-none absolute inset-0 border ${
            isDark ? 'border-[#F5F0E8]' : ''
          }`}
        />
      )}

      <kbd className="font-sans-clean text-[9px] font-semibold tracking-[0.22em] leading-none">
        ESC
      </kbd>

      <span
        aria-hidden="true"
        style={
          isDark
            ? undefined
            : {
                backgroundColor: isPressed
                  ? 'rgba(245, 240, 232, 0.35)'
                  : 'var(--color-border)',
              }
        }
        className={`w-[1px] h-3 transition-colors ${
          isDark
            ? isPressed
              ? 'bg-[#302923]/25'
              : 'bg-[#F5F0E8]/25 group-hover:bg-[#302923]/25'
            : ''
        }`}
      />

      <motion.span
        animate={{ rotate: isPressed ? 90 : 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center justify-center transition-transform duration-300 group-hover:rotate-90"
      >
        <X className="w-3.5 h-3.5" strokeWidth={1.8} />
      </motion.span>
    </motion.button>
  );
};
