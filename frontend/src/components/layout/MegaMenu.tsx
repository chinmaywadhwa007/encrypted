import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { MegaMenuData } from '../../types/store';

interface MegaMenuProps {
  data: MegaMenuData;
  onClose: () => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ data, onClose }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Close cleanly on Escape key or click outside the header/dropdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('header')) return;
      onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [onClose]);

  return (
    <motion.div
      ref={panelRef}
      role="region"
      aria-label={`${data.label} navigation menu`}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-text)',
        borderBottom: 'var(--border-width) solid var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
      className="hidden md:block absolute left-0 right-0 top-full z-50"
    >
      {/* Invisible top hover bridge prevents flickering when moving pointer from navbar to dropdown */}
      <div aria-hidden="true" className="absolute -top-2 inset-x-0 h-2" />

      <div className="max-w-[1440px] mx-auto px-[3.5vw] py-[26px]">
        {/* Top Information Bar */}
        <div
          style={{ borderBottomColor: 'var(--color-border)' }}
          className="flex items-center justify-between gap-6 pb-3.5 mb-5 border-b"
        >
          <span
            style={{ color: 'var(--color-accent)' }}
            className="text-[10px] font-medium tracking-[0.22em] uppercase truncate"
          >
            {data.tagline}
          </span>
          <Link
            to={`/shop/${data.slug}`}
            onClick={onClose}
            style={{ color: 'var(--color-heading)' }}
            className="group shrink-0 inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:opacity-75 transition-opacity"
          >
            <span className="editorial-link">VIEW ALL {data.label}</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>

        {/* Main Content Grid: Tablet 2-col | Desktop 4-col (21% / 21% / 21% / 37%) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[21fr_21fr_21fr_37fr] gap-x-7 xl:gap-x-9 gap-y-6 items-start">
          {data.columns.map((col) => (
            <div key={col.heading} className="min-w-0">
              <h3
                style={{ color: 'var(--color-heading)' }}
                className="text-[10px] font-semibold tracking-[0.22em] uppercase mb-3.5"
              >
                {col.heading}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      onClick={onClose}
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[13px] leading-[1.35] hover:opacity-100 editorial-link transition-opacity"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Column 4: Featured Editorial Campaign Card */}
          <div className="min-w-0">
            <Link
              to={data.featured.to}
              onClick={onClose}
              className="group block overflow-hidden"
            >
              <div
                style={{
                  borderRadius: 'var(--radius-card)',
                  backgroundColor: 'var(--color-surface-alt)',
                }}
                className="w-full aspect-[4/3] max-h-[228px] overflow-hidden"
              >
                <img
                  src={data.featured.image}
                  alt={data.featured.title}
                  className="w-full h-full object-cover object-[50%_18%] transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
              </div>
              <div
                style={{ borderBottomColor: 'transparent' }}
                className="pt-3 pb-0.5 flex items-center justify-between gap-4 border-b transition-colors"
              >
                <div className="min-w-0">
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[10px] font-semibold tracking-[0.22em] uppercase"
                  >
                    {data.featured.title}
                  </p>
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[12px] mt-0.5 truncate"
                  >
                    {data.featured.subtitle}
                  </p>
                </div>
                <ArrowRight
                  style={{ color: 'var(--color-heading)' }}
                  className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
