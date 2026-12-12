import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../product/ProductCard';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import type { HomepageSection } from '../../admin/types/admin';

interface BestOfSectionProps {
  section?: HomepageSection;
}

export const BestOfSection: React.FC<BestOfSectionProps> = ({ section }) => {
  const { state, publishedProducts } = useCms();

  const featuredList = useMemo(() => {
    const featured = publishedProducts.filter((p) => p.featured);
    const remaining = publishedProducts.filter((p) => !p.featured);
    return [...featured, ...remaining].slice(0, 8);
  }, [publishedProducts]);

  const customBg =
    section?.backgroundColor &&
    section.backgroundColor !== '#F5F4F0' &&
    section.backgroundColor !== '#F5F0E8'
      ? section.backgroundColor
      : undefined;

  return (
    <section
      style={{
        backgroundColor: customBg ?? 'var(--color-surface)',
        color: 'var(--color-text)',
      }}
      className="cv-section w-full py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 lg:mb-16">
          <div>
            <p
              style={{ color: 'var(--color-accent)' }}
              className="text-[10px] tracking-[0.28em] uppercase"
            >
              {section?.subtitle || 'WINTER 2026 — SIGNATURE SELECTION'}
            </p>
            <h2
              style={{ color: 'var(--color-heading)' }}
              className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[0.12em] uppercase mt-3 leading-none"
            >
              {section?.heading || 'BEST OF ENCRIPTED'}
            </h2>
            <p
              style={{ color: 'var(--color-text-muted)' }}
              className="font-editorial italic text-xl sm:text-2xl mt-3"
            >
              {section?.description || 'Considered pieces. Timeless winter style.'}
            </p>
          </div>

          <Link
            to={section?.ctaUrl || '/shop'}
            style={{
              color: 'var(--color-heading)',
              borderBottomColor: 'var(--color-primary)',
            }}
            className="group inline-flex items-center gap-2.5 text-[11px] font-medium tracking-[0.22em] uppercase border-b pb-1.5 hover:opacity-65 transition-opacity self-start md:self-auto"
          >
            <span>{section?.ctaText || 'SHOP ALL PIECES'}</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.6}
            />
          </Link>
        </div>

        {/* Mobile: 2-Column Compact Grid | Desktop: 4-Column Product Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          {featuredList.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {/* Bottom Editorial CTA */}
        <div
          style={{ borderTopColor: 'var(--color-border)' }}
          className="mt-16 pt-12 border-t flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[12px] tracking-[0.16em] uppercase"
          >
            COMPLIMENTARY EXPRESS DELIVERY ACROSS INDIA ON ORDERS ABOVE{' '}
            {formatINR(state.settings.freeShippingThreshold)}
          </p>
          <Link
            to="/shop"
            className="sf-btn-outline inline-flex items-center gap-3 px-8 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
          >
            VIEW ALL {publishedProducts.length} WINTER PIECES
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
};
