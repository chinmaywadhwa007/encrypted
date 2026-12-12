import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { resolvePhilosophyCards } from '../admin/utils/philosophyUtils';

export const BrandStoryPage: React.FC = () => {
  const { state } = useCms();
  const brandName = (state.settings.logoText || 'ENCRIPTED').trim() || 'ENCRIPTED';

  const philosophySec = state.homepagePublished.find((s) => s.type === 'design_philosophy');
  const pillars = useMemo(
    () => resolvePhilosophyCards(philosophySec).filter((c) => c.enabled),
    [philosophySec],
  );

  return (
    <main
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text)',
      }}
      className="min-h-screen"
    >
      {/* Editorial Hero */}
      <section
        style={{
          backgroundColor: 'var(--color-surface-alt)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
        className="w-full py-20 sm:py-28 lg:py-36"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <p
              style={{ color: 'var(--color-accent)' }}
              className="text-[10.5px] font-semibold tracking-[0.28em] uppercase"
            >
              THE {brandName} BRAND STORY · EST. 2026
            </p>
            <h1
              style={{ color: 'var(--color-heading)' }}
              className="font-editorial text-[clamp(3rem,6vw,5.4rem)] font-light leading-[0.95] tracking-[-0.02em] uppercase"
            >
              BEYOND THE
              <br />
              <span className="italic font-normal">ORDINARY.</span>
            </h1>
            <p
              style={{ color: 'var(--color-text-muted)' }}
              className="text-[15px] sm:text-[16px] leading-relaxed max-w-xl font-light"
            >
              Founded around architectural restraint and enduring winter craftsmanship, {brandName}{' '}
              approaches cold-weather dressing as a quiet discipline: traceable natural wool,
              extra-fine merino, and monochrome tailoring made to move effortlessly across seasons.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div
              style={{ borderColor: 'var(--color-border)' }}
              className="border overflow-hidden aspect-[4/5] max-h-[500px] w-full bg-[#171717]"
            >
              <img
                src="/images/lookbook-duo.jpg"
                alt={`${brandName} Atelier Story`}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Four Design Method Chapters */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-16">
        <div
          style={{ borderBottomColor: 'var(--color-border)' }}
          className="pb-6 border-b flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <p
              style={{ color: 'var(--color-accent)' }}
              className="text-[10px] font-semibold tracking-[0.26em] uppercase"
            >
              OUR FOUR PILLARS
            </p>
            <h2
              style={{ color: 'var(--color-heading)' }}
              className="font-editorial text-3xl sm:text-4xl lg:text-5xl mt-2"
            >
              The {brandName} Method
            </h2>
          </div>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[13px] max-w-md leading-relaxed"
          >
            Every silhouette passes through four considered stages—from personal identity and
            directional proportion to movement testing and tactile finishing.
          </p>
        </div>

        <div className="space-y-14">
          {pillars.map((pillar, idx) => (
            <article
              key={pillar.id}
              style={{ borderBottomColor: 'var(--color-border)' }}
              className="pb-14 border-b last:border-b-0 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div
                  style={{ borderColor: 'var(--color-border)' }}
                  className="border overflow-hidden aspect-[4/3] bg-[#171717]"
                >
                  {pillar.image && (
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>
              </div>

              <div className={`lg:col-span-7 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="flex items-center gap-3 text-[10px] font-mono tracking-[0.24em] uppercase">
                  <span style={{ color: 'var(--color-accent)' }}>CHAPTER {pillar.number}</span>
                  <span style={{ backgroundColor: 'var(--color-border)' }} className="w-6 h-[1px]" />
                  <span style={{ color: 'var(--color-text-muted)' }}>{pillar.tag}</span>
                </div>

                <h3
                  style={{ color: 'var(--color-heading)' }}
                  className="font-editorial text-3xl sm:text-4xl uppercase leading-tight"
                >
                  {pillar.title}
                </h3>

                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[14.5px] leading-relaxed max-w-xl"
                >
                  {pillar.description}
                </p>

                {pillar.ctaUrl && pillar.ctaUrl !== '/brand-story' && (
                  <Link
                    to={pillar.ctaUrl}
                    style={{ color: 'var(--color-heading)' }}
                    className="inline-flex items-center gap-2 pt-2 text-[10.5px] font-semibold tracking-[0.2em] uppercase underline underline-offset-4 hover:opacity-70"
                  >
                    <span>{pillar.ctaLabel || 'DISCOVER MORE'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Atelier Standards Footer Band */}
      <section
        style={{
          backgroundColor: 'var(--color-surface-alt)',
          borderTop: 'var(--border-width) solid var(--color-border)',
        }}
        className="w-full py-20"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 text-center space-y-6">
          <p
            style={{ color: 'var(--color-accent)' }}
            className="text-[10px] font-semibold tracking-[0.28em] uppercase"
          >
            WINTER 2026 ARCHIVE
          </p>
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="font-editorial text-3xl sm:text-5xl max-w-2xl mx-auto leading-tight"
          >
            Experience the Winter Edit in Full
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/shop"
              className="sf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
            >
              <span>Shop Winter 2026</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/lookbook"
              className="sf-btn-outline inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
            >
              <span>View Lookbook</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};
