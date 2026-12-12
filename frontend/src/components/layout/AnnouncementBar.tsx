import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import { resolveAnnouncementBarConfig } from '../../admin/utils/announcementUtils';

interface AnnouncementSlide {
  id: string;
  text: string;
  to: string;
}

export const AnnouncementBar: React.FC = () => {
  const { openAppModal } = useStore();
  const { state } = useCms();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const section = state.homepagePublished.find((s) => s.type === 'announcement_bar');
  const config = useMemo(() => resolveAnnouncementBarConfig(section), [section]);

  const slides: AnnouncementSlide[] = useMemo(() => {
    const list: AnnouncementSlide[] = config.messages
      .filter((m) => m.enabled && m.text.trim().length > 0)
      .map((m) => ({
        id: m.id,
        text: m.text.trim(),
        to: m.url.trim() || '/shop',
      }));

    if (config.includeFreeShippingSlide) {
      list.push({
        id: 'cms-shipping',
        text: `COMPLIMENTARY EXPRESS DELIVERY ON ORDERS ABOVE ${formatINR(state.settings.freeShippingThreshold)}`,
        to: '/help',
      });
    }

    return list.length > 0
      ? list
      : [{ id: 'fallback', text: 'WINTER 2026 — THE WINTER EDIT NOW LIVE', to: '/shop' }];
  }, [config.messages, config.includeFreeShippingSlide, state.settings.freeShippingThreshold]);

  useEffect(() => {
    if (paused || !config.autoRotate || slides.length <= 1) return;
    const intervalMs = Math.max(2000, Math.round(config.rotationIntervalSec * 1000));
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, config.autoRotate, config.rotationIntervalSec, slides.length]);

  if (!config.enabled) {
    return null;
  }

  const safeIndex = activeIndex % slides.length;
  const currentSlide = slides[safeIndex];

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const bgColor = config.useThemeColors ? 'var(--color-footer-bg)' : config.backgroundColor;
  const textColor = config.useThemeColors ? 'var(--color-footer-text)' : config.textColor;
  const accentColor = config.useThemeColors ? 'var(--color-accent)' : config.accentColor;
  const mutedColor = config.useThemeColors ? 'var(--color-footer-muted)' : config.textColor;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        borderBottomColor: 'var(--color-border)',
      }}
      className="w-full text-[10px] sm:text-[11px] tracking-[0.18em] uppercase border-b"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-12 h-9 flex items-center justify-between gap-3">
        {/* Left subtle slide index on large screens */}
        {config.showSlideCounter ? (
          <div
            style={{ color: accentColor }}
            className="hidden lg:flex items-center gap-2 w-48 text-[9px] tracking-[0.22em]"
          >
            <span>{String(safeIndex + 1).padStart(2, '0')}</span>
            <span className="w-5 h-[1px] bg-current opacity-30" />
            <span>{String(slides.length).padStart(2, '0')}</span>
          </div>
        ) : (
          <div className="hidden lg:block w-48" aria-hidden="true" />
        )}

        {/* Center Rotating Announcement Carousel */}
        <div className="flex-1 flex items-center justify-center gap-2 sm:gap-4 min-w-0 max-w-xl mx-auto">
          {config.showArrows && slides.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous announcement"
              style={{ color: accentColor }}
              className="p-1 hover:opacity-100 opacity-85 transition-opacity shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>
          )}

          <div className="relative flex-1 h-5 overflow-hidden flex items-center justify-center">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`${currentSlide.id}-${currentSlide.text}`}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="w-full text-center truncate"
              >
                <Link
                  to={currentSlide.to}
                  className="inline-block font-normal opacity-95 hover:opacity-100 transition-opacity truncate max-w-full"
                >
                  {currentSlide.text}
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {config.showArrows && slides.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next announcement"
              style={{ color: accentColor }}
              className="p-1 hover:opacity-100 opacity-85 transition-opacity shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>
          )}
        </div>

        {/* Right Utility Links */}
        {config.showUtilityLinks ? (
          <div
            style={{ color: mutedColor }}
            className="hidden md:flex items-center justify-end gap-5 text-[10px] tracking-[0.16em] shrink-0 opacity-85"
          >
            <button
              type="button"
              onClick={openAppModal}
              className="hover:opacity-100 transition-opacity cursor-pointer uppercase"
            >
              Download App
            </button>
            <span className="opacity-30" aria-hidden="true">
              |
            </span>
            <Link to="/track-order" className="hover:opacity-100 transition-opacity">
              Track Order
            </Link>
            <span className="opacity-30" aria-hidden="true">
              |
            </span>
            <Link to="/help" className="hover:opacity-100 transition-opacity">
              Help
            </Link>
          </div>
        ) : (
          <div className="hidden md:block w-48" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
