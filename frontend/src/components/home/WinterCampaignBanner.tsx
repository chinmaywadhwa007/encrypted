import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ArmorRingCarousel } from './ArmorRingCarousel';
import type { HomepageSection } from '../../admin/types/admin';

interface WinterCampaignBannerProps {
  section?: HomepageSection;
}

export const WinterCampaignBanner: React.FC<WinterCampaignBannerProps> = ({ section }) => {
  const headingParts = (section?.heading || 'WINTER ESSENTIALS').split(' ');
  const firstWord = headingParts[0] || 'WINTER';
  const restWords = headingParts.slice(1).join(' ') || 'ESSENTIALS';

  const customBg =
    section?.backgroundColor &&
    section.backgroundColor !== '#EAE7E0' &&
    section.backgroundColor !== '#EAE1D5' &&
    section.backgroundColor !== '#F5F4F0'
      ? section.backgroundColor
      : undefined;

  return (
    <section
      style={{
        backgroundColor: customBg ?? 'var(--color-surface-alt)',
        color: 'var(--color-text)',
        borderBottom: 'var(--border-width) solid var(--color-border)',
      }}
      className="cv-section w-full"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 min-h-[820px] lg:min-h-[900px]">
        {/* Left: Editorial Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 flex flex-col justify-between px-6 sm:px-10 lg:pl-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:pr-12 xl:pr-14 py-14 lg:py-20"
        >
          <div
            style={{ color: 'var(--color-text-muted)' }}
            className="flex items-center justify-between text-[10px] tracking-[0.26em] uppercase"
          >
            <span>{section?.badgeText || 'CAMPAIGN 02 — ENCRIPTED STUDIO'}</span>
            <span>WINTER 2026</span>
          </div>

          <div className="my-12 lg:my-0 max-w-md">
            <p
              style={{ color: 'var(--color-accent)' }}
              className="text-[11px] font-medium tracking-[0.28em] uppercase mb-5"
            >
              {section?.subtitle || 'NEW SEASON'}
            </p>
            <h2
              style={{ color: 'var(--color-heading)' }}
              className="font-editorial text-[clamp(3.1rem,5.4vw,5rem)] font-light leading-[0.94] tracking-[-0.02em] uppercase"
            >
              {firstWord}
              <br />
              {restWords}
            </h2>
            <p
              style={{ color: 'var(--color-text-muted)' }}
              className="mt-7 text-[15px] sm:text-[16px] leading-relaxed font-light max-w-sm"
            >
              {section?.description || 'Designed for colder days. Styled for every moment.'}
            </p>

            {/* Editorial Look Preview Strip */}
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-card)',
                border: 'var(--border-width) solid var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
              className="mt-8 flex items-center gap-4 p-3"
            >
              <img
                src={section?.image || '/images/campaign-banner.jpg'}
                alt="ENCRIPTED Winter Essentials Editorial"
                loading="lazy"
                decoding="async"
                className="w-16 h-20 object-cover object-top shrink-0"
              />
              <div className="min-w-0">
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[9px] tracking-[0.24em] uppercase"
                >
                  LOOK 02 — SIGNATURE COAT
                </p>
                <p
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[12px] font-medium mt-1 truncate"
                >
                  Oversized Wool Blend Coat
                </p>
                <Link
                  to="/product/oversized-wool-blend-coat"
                  style={{ color: 'var(--color-text-muted)' }}
                  className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase hover:opacity-100 mt-1.5 editorial-link"
                >
                  VIEW GARMENT
                  <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to={section?.ctaUrl || '/shop'}
                className="sf-btn-primary group inline-flex items-center gap-3 px-8 py-4 text-[11px] font-medium tracking-[0.22em] uppercase"
              >
                <span>{section?.ctaText || 'EXPLORE THE COLLECTION'}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>

          <div
            style={{
              borderTopColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
            className="pt-8 border-t grid grid-cols-3 gap-4 text-[10px] tracking-[0.16em] uppercase"
          >
            <div>
              <span style={{ color: 'var(--color-accent)' }} className="block mb-1">
                MATERIAL
              </span>
              <span>VIRGIN WOOL</span>
            </div>
            <div>
              <span style={{ color: 'var(--color-accent)' }} className="block mb-1">
                SILHOUETTE
              </span>
              <span>ARCHITECTURAL</span>
            </div>
            <div>
              <span style={{ color: 'var(--color-accent)' }} className="block mb-1">
                PALETTE
              </span>
              <span>MONOCHROME</span>
            </div>
          </div>
        </motion.div>

        {/* Right: Full-Bleed Sculptural 3D Rotating Winter Product Carousel Showcase */}
        <div className="lg:col-span-7 bg-[#050505]">
          <ArmorRingCarousel />
        </div>
      </div>
    </section>
  );
};
