import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { HomepageSection } from '../../admin/types/admin';
import { useCms } from '../../context/CmsContext';

interface HeroSectionProps {
  section?: HomepageSection;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ section }) => {
  const { state } = useCms();
  const desktopImg = section?.image || '/images/hero-model.jpg';
  const mobileImg = section?.mobileImage || desktopImg;
  const heading = section?.heading || 'THE ART OF LAYERING.';
  const headingWords = heading.split(' ');
  const lastWord = headingWords.length > 1 ? headingWords.pop() : '';
  const leadHeading = headingWords.join(' ');
  const customBg =
    section?.backgroundColor &&
    section.backgroundColor !== '#EAE7E0' &&
    section.backgroundColor !== '#EAE1D5' &&
    section.backgroundColor !== '#F5F4F0'
      ? section.backgroundColor
      : undefined;

  return (
    <section
      aria-label="ENCRIPTED Winter 2026 Campaign"
      style={{
        backgroundColor: customBg ?? 'var(--color-background)',
        borderBottom: 'var(--border-width) solid var(--color-border)',
      }}
      className="relative w-full min-h-[82vh] lg:min-h-[calc(100vh-110px)] max-h-[960px] overflow-hidden flex items-stretch"
    >
      {/* Background Campaign Photography */}
      <motion.div
        initial={{ scale: 1.05, opacity: 0.9 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <picture className="block w-full h-full">
          <source media="(min-width: 640px)" srcSet={desktopImg} />
          <img
            src={mobileImg}
            alt="ENCRIPTED Winter 2026 Campaign"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-[72%_18%] sm:object-[68%_15%] lg:object-[62%_14%]"
          />
        </picture>
        {/* Theme-aware architectural legibility veil */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, var(--color-hero-veil-start) 0%, var(--color-hero-veil-mid) 40%, var(--color-hero-veil-end) 68%, rgba(17,17,17,0.12) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 pointer-events-none lg:hidden"
          style={{
            background:
              'linear-gradient(to top, var(--color-hero-veil-start) 0%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Oversized Editorial ENCRIPTED Typography Layered Across Architectural Space */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-[14%] sm:top-[16%] lg:top-[14%] flex justify-start lg:justify-center overflow-hidden z-10 px-4 sm:px-8"
      >
        <span
          style={{ color: 'var(--color-heading)' }}
          className="font-sans-clean font-extrabold uppercase tracking-[0.16em] text-[clamp(3.2rem,12.2vw,11.6rem)] leading-[0.86] opacity-[0.09] whitespace-nowrap"
        >
          {state.settings.logoText || 'ENCRIPTED'}
        </span>
      </motion.div>

      {/* Foreground Editorial Content Grid */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16 lg:py-20 flex flex-col justify-between">
        {/* Top subtle campaign coordinates */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          style={{ color: 'var(--color-heading)' }}
          className="flex items-center justify-between text-[10px] tracking-[0.26em] uppercase opacity-75"
        >
          <span>{section?.badgeText || 'THE WINTER EDIT — CHAPTER 01'}</span>
          <span className="hidden sm:inline">{state.settings.tagline || 'FASHION THAT MOVES WITH YOU'}</span>
        </motion.div>

        {/* Main Left Copy + Bottom Right Stamp */}
        <div className="mt-auto pt-24 sm:pt-28 lg:pt-32 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          {/* Left-side Editorial Copy */}
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{ color: 'var(--color-heading)' }}
              className="text-[11px] sm:text-[12px] font-semibold tracking-[0.32em] uppercase mb-4 flex items-center gap-3"
            >
              <span
                style={{ backgroundColor: 'var(--color-heading)' }}
                className="w-8 h-[1px]"
              />
              <span>{section?.subtitle || 'WINTER 2026'}</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ color: 'var(--color-heading)' }}
              className="font-editorial text-[clamp(3.4rem,7vw,6.2rem)] font-light leading-[0.92] tracking-[-0.02em] uppercase"
            >
              {leadHeading}
              {lastWord && (
                <>
                  <br />
                  <span className="italic font-normal">{lastWord}</span>
                </>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
              style={{ color: 'var(--color-text)' }}
              className="mt-6 text-[15px] sm:text-[16px] max-w-md leading-relaxed"
            >
              {section?.description || 'Discover a new expression of winter style.'}
            </motion.p>

            {/* Primary & Secondary Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to={section?.ctaUrl || '/shop'}
                className="sf-btn-primary group inline-flex items-center gap-3 px-7 sm:px-8 py-4 text-[11px] font-medium tracking-[0.22em] uppercase"
              >
                <span>{section?.ctaText || 'EXPLORE COLLECTION'}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>

              <Link
                to={section?.secondaryCtaUrl || '/lookbook'}
                style={{ backgroundColor: 'var(--color-nav-bg-translucent)' }}
                className="sf-btn-outline inline-flex items-center justify-center backdrop-blur-xs px-7 sm:px-8 py-4 text-[11px] font-medium tracking-[0.22em] uppercase"
              >
                {section?.secondaryCtaText || 'DISCOVER THE LOOK'}
              </Link>
            </motion.div>
          </div>

          {/* Bottom-right Campaign Stamp */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'var(--color-nav-bg-translucent)',
              color: 'var(--color-heading)',
              borderRadius: 'var(--radius-card)',
            }}
            className="self-end text-right px-4 py-3 backdrop-blur-xs"
          >
            <div
              style={{ borderRightColor: 'var(--color-heading)' }}
              className="inline-flex flex-col items-end border-r-2 pr-4"
            >
              <span className="text-[11px] sm:text-[12px] font-semibold tracking-[0.34em] uppercase leading-relaxed">
                WINTER
              </span>
              <span className="text-[11px] sm:text-[12px] font-semibold tracking-[0.34em] uppercase leading-relaxed">
                COLLECTION
              </span>
              <span className="font-editorial text-3xl sm:text-4xl font-light tracking-[0.14em] leading-none mt-1">
                2026
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
