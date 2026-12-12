import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { HomepageSection } from '../../admin/types/admin';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';

interface EditorialManifestoProps {
  section?: HomepageSection;
  mode?: 'story' | 'trust' | 'both';
}

export const EditorialManifesto: React.FC<EditorialManifestoProps> = ({
  section,
  mode = 'both',
}) => {
  const { state } = useCms();
  const customBg =
    section?.backgroundColor &&
    section.backgroundColor !== '#EAE7E0' &&
    section.backgroundColor !== '#EAE1D5' &&
    section.backgroundColor !== '#DFD3C3'
      ? section.backgroundColor
      : undefined;

  if (mode === 'trust') {
    return (
      <section
        style={{
          backgroundColor: customBg ?? 'var(--color-surface-alt)',
          color: 'var(--color-text)',
          borderTop: 'var(--border-width) solid var(--color-border)',
        }}
        className="cv-section w-full py-14 lg:py-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="px-4">
              <p
                style={{ color: 'var(--color-heading)' }}
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              >
                ARCHITECTURAL TAILORING
              </p>
              <p
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[12px] mt-2 leading-relaxed"
              >
                Relaxed modern proportions refined for seamless winter layering.
              </p>
            </div>
            <div
              style={{ borderColor: 'var(--color-border)' }}
              className="px-4 md:border-x"
            >
              <p
                style={{ color: 'var(--color-heading)' }}
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              >
                NOBLE WINTER FIBERS
              </p>
              <p
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[12px] mt-2 leading-relaxed"
              >
                Double-faced virgin wool, Inner Mongolian cashmere, and 500gsm fleece.
              </p>
            </div>
            <div className="px-4">
              <p
                style={{ color: 'var(--color-heading)' }}
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              >
                EFFORTLESS DELIVERY
              </p>
              <p
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[12px] mt-2 leading-relaxed"
              >
                Complimentary express shipping above{' '}
                {formatINR(state.settings.freeShippingThreshold)} &amp; 14-day studio returns.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      style={{
        backgroundColor: customBg ?? 'var(--color-manifesto-bg)',
        color: 'var(--color-text)',
        borderTop: 'var(--border-width) solid var(--color-border)',
      }}
      className="cv-section w-full py-20 lg:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <p
            style={{ color: 'var(--color-accent)' }}
            className="text-[10px] tracking-[0.3em] uppercase"
          >
            {section?.subtitle || 'ENCRIPTED — WINTER 2026 PHILOSOPHY'}
          </p>
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-light mt-5 leading-[1.08]"
          >
            {section?.heading || '“Fashion That Moves With You.”'}
          </h2>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[14px] mt-6 leading-relaxed max-w-xl mx-auto font-light"
          >
            {section?.description ||
              'Every garment in The Winter Edit is stripped of excess—engineered from traceable virgin wool, pure extra-fine merino, and heavyweight organic cotton to endure winter after winter.'}
          </p>
          <div className="mt-9">
            <Link
              to={section?.ctaUrl || '/lookbook'}
              style={{
                color: 'var(--color-heading)',
                borderBottomColor: 'var(--color-primary)',
              }}
              className="group inline-flex items-center gap-2.5 text-[11px] font-medium tracking-[0.22em] uppercase border-b pb-1.5 hover:opacity-65 transition-opacity"
            >
              <span>{section?.ctaText || 'EXPLORE WINTER 2026 LOOKBOOK'}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
