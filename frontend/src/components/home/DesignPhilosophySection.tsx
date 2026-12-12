import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import type { DesignPhilosophyCard, HomepageSection } from '../../admin/types/admin';
import { resolvePhilosophyCards } from '../../admin/utils/philosophyUtils';
import { isDarkColor } from '../../admin/utils/themeUtils';
import { useCms } from '../../context/CmsContext';

interface DesignPhilosophySectionProps {
  section?: HomepageSection;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

interface FloatingPlateProps {
  card: DesignPhilosophyCard;
  index: number;
  allTags: { number: string; tag: string }[];
  brandName: string;
  isDesktop: boolean;
  isActive: boolean;
  scrollYProgress: MotionValue<number>;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  cardRef: (el: HTMLDivElement | null) => void;
}

const FloatingPhilosophyPlate: React.FC<FloatingPlateProps> = React.memo(
  ({
    card,
    index,
    allTags,
    brandName,
    isDesktop,
    isActive,
    scrollYProgress,
    onHoverStart,
    onHoverEnd,
    cardRef,
  }) => {
    // Subtle per-card vertical parallax on desktop only (GPU transform, zero layout thrash)
    const parallaxSpan = index % 2 === 0 ? 18 : -16;
    const parallaxY = useTransform(
      scrollYProgress,
      [0, 1],
      isDesktop ? [parallaxSpan, -parallaxSpan] : [0, 0],
    );

    const darkSurface = isDarkColor(card.backgroundColor);
    const ruleColor = darkSurface ? 'rgba(247, 244, 238, 0.16)' : 'rgba(23, 23, 23, 0.14)';
    const mutedInk = darkSurface ? 'rgba(247, 244, 238, 0.72)' : 'rgba(23, 23, 23, 0.68)';

    // Alternating left/right stagger + overlap for desktop floating deck
    const staggerClass =
      index === 0
        ? 'lg:mr-12 xl:mr-20'
        : index % 2 === 1
          ? 'lg:ml-12 xl:ml-24 lg:-mt-12 xl:-mt-16'
          : 'lg:mr-10 xl:mr-18 lg:-mt-12 xl:-mt-16';

    const restRotation = isDesktop ? card.rotationDeg : 0;
    const hoverRotation = isDesktop ? card.rotationDeg * 0.18 : 0;

    return (
      <motion.div
        ref={cardRef}
        style={{
          y: parallaxY,
          zIndex: isActive ? 50 : 10 + index * 5,
        }}
        className={`relative will-change-transform ${staggerClass}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.68, delay: Math.min(index * 0.06, 0.18), ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.article
            animate={{
              rotate: isActive ? hoverRotation : restRotation,
              scale: isActive && isDesktop ? 1.02 : 1,
              y: isActive && isDesktop ? -6 : 0,
            }}
            transition={{
              duration: 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            onMouseEnter={onHoverStart}
            onMouseLeave={onHoverEnd}
            onFocus={onHoverStart}
            onBlur={onHoverEnd}
          style={{
            backgroundColor: card.backgroundColor,
            color: card.textColor,
            borderColor: ruleColor,
            boxShadow: isActive
              ? '0 34px 72px -18px rgba(17, 17, 17, 0.34), 0 8px 20px -6px rgba(17, 17, 17, 0.16)'
              : '0 22px 48px -18px rgba(17, 17, 17, 0.22), 0 4px 14px -4px rgba(17, 17, 17, 0.10)',
          }}
          className="group relative w-full overflow-hidden border rounded-[2px] transition-shadow duration-500"
        >
          {/* Top Architectural Swiss Coordinate Bar */}
          <div
            style={{ borderBottomColor: ruleColor }}
            className="px-5 sm:px-7 py-3 border-b flex items-center justify-between gap-3 text-[9px] sm:text-[9.5px] font-medium tracking-[0.24em] uppercase"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono opacity-85">{card.codeLabel || `${card.number} · METHOD`}</span>
              <span style={{ backgroundColor: ruleColor }} className="w-5 h-[1px] shrink-0" />
              <span style={{ color: mutedInk }} className="truncate">
                {card.tag}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0" style={{ color: mutedInk }}>
              <span className="hidden sm:inline">{brandName} / 26</span>
              <Plus className="w-3 h-3 opacity-60" strokeWidth={1.6} aria-hidden="true" />
            </div>
          </div>

          {/* CARD BODY: 5 Distinct Swiss Editorial Layouts */}
          {card.layout === 'typography-only' ? (
            <div className="relative p-6 sm:p-9 lg:p-10 min-h-[280px] sm:min-h-[320px] flex flex-col justify-between gap-8">
              {/* Oversized Monumental Background Numeral */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-2 -top-4 font-sans-clean font-extrabold text-[clamp(7rem,15vw,12rem)] leading-none tracking-[-0.06em] opacity-[0.14]"
              >
                {card.number}
              </span>

              <div className="relative z-10 max-w-xl space-y-4">
                <p
                  style={{ color: mutedInk }}
                  className="text-[10px] tracking-[0.26em] uppercase"
                >
                  PILLAR {card.number} — {card.tag}
                </p>
                <h3 className="font-sans-clean font-semibold uppercase tracking-[-0.02em] text-[clamp(1.75rem,3.4vw,2.9rem)] leading-[0.98]">
                  {card.title}
                </h3>
                <p
                  style={{ color: mutedInk }}
                  className="text-[13.5px] sm:text-[14.5px] leading-relaxed max-w-md font-light"
                >
                  {card.description}
                </p>
              </div>

              <div
                style={{ borderTopColor: ruleColor }}
                className="relative z-10 pt-4 border-t flex items-center justify-between gap-4"
              >
                <span
                  style={{ color: mutedInk }}
                  className="text-[9px] font-mono tracking-[0.22em] uppercase"
                >
                  ARCHITECTURAL MANIFESTO · NO. {card.number}
                </span>
                {card.ctaLabel && (
                  <Link
                    to={card.ctaUrl || '/shop'}
                    className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-70 transition-opacity"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </Link>
                )}
              </div>
            </div>
          ) : card.layout === 'rust-editorial' ? (
            <div className="relative grid grid-cols-1 sm:grid-cols-12 min-h-[300px] sm:min-h-[340px]">
              {/* Monumental Bleeding Numeral echoing reference top rust plate */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute right-[36%] sm:right-[40%] -top-5 font-sans-clean font-extrabold text-[clamp(6.8rem,12vw,10.5rem)] leading-none tracking-[-0.06em] opacity-[0.16] z-0"
              >
                {card.number}
              </span>

              <div className="relative z-10 sm:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-7">
                <div className="space-y-4">
                  <span
                    style={{ borderColor: ruleColor, color: mutedInk }}
                    className="inline-block border px-2.5 py-1 text-[9px] tracking-[0.24em] uppercase"
                  >
                    CARD {card.number} — {card.tag}
                  </span>
                  <h3 className="font-sans-clean font-bold uppercase tracking-[-0.025em] text-[clamp(1.75rem,3vw,2.65rem)] leading-[0.98]">
                    {card.title}
                  </h3>
                  <p
                    style={{ color: mutedInk }}
                    className="text-[13px] sm:text-[14px] leading-relaxed max-w-sm font-light"
                  >
                    {card.description}
                  </p>
                </div>

                <div
                  style={{ borderTopColor: ruleColor }}
                  className="pt-4 border-t flex items-center justify-between gap-3"
                >
                  {card.ctaLabel ? (
                    <Link
                      to={card.ctaUrl || '/lookbook'}
                      className="group/cta inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-75 transition-opacity"
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-1"
                        strokeWidth={1.6}
                      />
                    </Link>
                  ) : (
                    <span />
                  )}
                  <span className="font-mono text-[9.5px] opacity-60 tracking-[0.2em]">
                    {card.number}/04
                  </span>
                </div>
              </div>

              <div
                style={{ borderLeftColor: ruleColor }}
                className="relative sm:col-span-5 sm:border-l p-4 sm:p-5 flex items-center"
              >
                <div className="relative w-full aspect-[4/3] sm:aspect-[4/5] overflow-hidden bg-black/20">
                  {card.image && (
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <span className="pointer-events-none absolute top-2 left-2 text-[8px] font-mono tracking-[0.2em] uppercase px-2 py-0.5 bg-black/65 text-[#F7F4EE]">
                    FIG. {card.number}
                  </span>
                </div>
              </div>
            </div>
          ) : card.layout === 'swiss-process' ? (
            <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[310px] sm:min-h-[350px]">
              {/* Left: Swiss Ruled Process Index + Editorial Copy (directly echoing reference black plate) */}
              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  {/* Ruled Process Index Rows */}
                  <div style={{ borderColor: ruleColor }} className="border-y divide-y">
                    {allTags.map((row) => {
                      const isCurrent = row.tag.toUpperCase() === card.tag.toUpperCase();
                      return (
                        <div
                          key={`${card.id}-row-${row.number}`}
                          style={{ borderColor: ruleColor }}
                          className={`py-1.5 flex items-center justify-between gap-3 text-[11px] sm:text-[12px] tracking-[0.18em] uppercase ${
                            isCurrent ? 'font-semibold opacity-100' : 'opacity-40'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="font-mono text-[9.5px] opacity-75">{row.number}</span>
                            <span>{row.tag}</span>
                          </span>
                          {isCurrent && (
                            <span className="text-[8.5px] font-mono tracking-[0.22em] opacity-80">
                              ACTIVE
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-1 space-y-2">
                    <h3 className="font-editorial text-[clamp(1.75rem,2.9vw,2.55rem)] leading-[1.02] tracking-[-0.01em] uppercase">
                      {card.title}
                    </h3>
                    <p
                      style={{ color: mutedInk }}
                      className="text-[13px] leading-relaxed font-light max-w-sm"
                    >
                      {card.description}
                    </p>
                  </div>
                </div>

                {card.ctaLabel && (
                  <div
                    style={{ borderTopColor: ruleColor }}
                    className="pt-3.5 border-t flex items-center justify-between"
                  >
                    <Link
                      to={card.ctaUrl || '/shop'}
                      className="group/cta inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-75 transition-opacity"
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-1"
                        strokeWidth={1.6}
                      />
                    </Link>
                    <span
                      style={{ color: mutedInk }}
                      className="text-[9px] font-mono tracking-[0.2em]"
                    >
                      SILHOUETTE · 26
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Dark Monochromatic Editorial Frame */}
              <div
                style={{ borderLeftColor: ruleColor }}
                className="sm:col-span-5 sm:border-l p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="relative w-full aspect-[4/3] sm:aspect-[4/5] overflow-hidden bg-black/40">
                  {card.image && (
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div
                  style={{ color: mutedInk }}
                  className="flex items-center justify-between text-[8.5px] font-mono tracking-[0.2em] uppercase"
                >
                  <span>MONOCHROME</span>
                  <span>WINTER 26</span>
                </div>
              </div>
            </div>
          ) : card.layout === 'ivory-gallery' ? (
            <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[300px] sm:min-h-[340px]">
              {/* Left: Crisp Ivory Swiss Specification Rows + Title (echoing reference white gallery plate) */}
              <div className="sm:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      style={{ color: mutedInk }}
                      className="text-[9.5px] font-mono tracking-[0.24em] uppercase"
                    >
                      DESIGN / {card.number}
                    </span>
                    <span className="font-editorial italic text-2xl opacity-55">
                      {card.number}
                    </span>
                  </div>

                  <h3 className="font-sans-clean font-bold uppercase tracking-[-0.025em] text-[clamp(1.6rem,2.7vw,2.35rem)] leading-[1.02]">
                    {card.title}
                  </h3>

                  <p
                    style={{ color: mutedInk }}
                    className="text-[13px] leading-relaxed font-light"
                  >
                    {card.description}
                  </p>

                  {/* Micro Swiss Specification Rules */}
                  <div
                    style={{ borderTopColor: ruleColor }}
                    className="pt-3 border-t grid grid-cols-3 gap-2 text-[8.5px] tracking-[0.18em] uppercase"
                  >
                    <div>
                      <span style={{ color: mutedInk }} className="block opacity-70">
                        FIT
                      </span>
                      <span className="font-semibold">RELAXED</span>
                    </div>
                    <div>
                      <span style={{ color: mutedInk }} className="block opacity-70">
                        WEIGHT
                      </span>
                      <span className="font-semibold">BALANCED</span>
                    </div>
                    <div>
                      <span style={{ color: mutedInk }} className="block opacity-70">
                        FORM
                      </span>
                      <span className="font-semibold">FLUID</span>
                    </div>
                  </div>
                </div>

                {card.ctaLabel && (
                  <Link
                    to={card.ctaUrl || '/collection/outerwear-edit'}
                    style={{ borderTopColor: ruleColor }}
                    className="group/cta pt-3.5 border-t inline-flex items-center justify-between text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-70 transition-opacity"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-1"
                      strokeWidth={1.6}
                    />
                  </Link>
                )}
              </div>

              {/* Right: Framed Architectural Winter Outfit Photograph */}
              <div
                style={{ borderLeftColor: ruleColor }}
                className="sm:col-span-6 sm:border-l p-4 sm:p-6 flex items-center"
              >
                <div className="relative w-full aspect-[4/3] sm:aspect-[4/4.4] overflow-hidden bg-[#171717]">
                  {card.image && (
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-white/60"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-white/60"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* taupe-details (Card 04 — DETAILS · Macro Knitwear/Wool + Brand Story CTA) */
            <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[300px] sm:min-h-[340px]">
              {/* Left: Macro Textile Photography */}
              <div
                style={{ borderRightColor: ruleColor }}
                className="sm:col-span-5 sm:border-r p-4 sm:p-5 flex items-center"
              >
                <div className="relative w-full aspect-[4/3] sm:aspect-[4/4.8] overflow-hidden bg-black/20">
                  {card.image && (
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  )}
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 bg-black/70 text-[#F5F4F0] px-2 py-0.5 text-[8px] font-mono tracking-[0.2em] uppercase">
                    MACRO TEXTURE · {card.number}
                  </span>
                </div>
              </div>

              {/* Right: Craft Details, Textile Specs & Brand Story Link */}
              <div className="relative sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute right-5 top-3 font-sans-clean font-extrabold text-[4.5rem] leading-none tracking-[-0.06em] opacity-[0.12]"
                >
                  {card.number}
                </span>

                <div className="relative z-10 space-y-3.5">
                  <p
                    style={{ color: mutedInk }}
                    className="text-[9.5px] font-mono tracking-[0.24em] uppercase"
                  >
                    ATELIER CRAFT — {card.tag}
                  </p>
                  <h3 className="font-editorial text-[clamp(1.85rem,3vw,2.7rem)] leading-[1.0] tracking-[-0.01em] uppercase">
                    {card.title}
                  </h3>
                  <p
                    style={{ color: mutedInk }}
                    className="text-[13px] sm:text-[14px] leading-relaxed font-light max-w-md"
                  >
                    {card.description}
                  </p>

                  {/* Textile Provenance Strip */}
                  <div
                    style={{ borderColor: ruleColor }}
                    className="pt-3 border-t flex flex-wrap gap-x-5 gap-y-1.5 text-[9px] font-mono tracking-[0.18em] uppercase opacity-85"
                  >
                    <span>VIRGIN WOOL</span>
                    <span>·</span>
                    <span>EXTRA-FINE MERINO</span>
                    <span>·</span>
                    <span>HAND-FINISHED</span>
                  </div>
                </div>

                {card.ctaLabel && (
                  <div
                    style={{ borderTopColor: ruleColor }}
                    className="relative z-10 pt-4 border-t flex items-center justify-between gap-3"
                  >
                    <Link
                      to={card.ctaUrl || '/brand-story'}
                      className="group/cta inline-flex items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.22em] uppercase hover:opacity-75 transition-opacity"
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                        strokeWidth={1.6}
                      />
                    </Link>
                    <span
                      style={{ color: mutedInk }}
                      className="text-[9px] font-mono tracking-[0.2em] uppercase"
                    >
                      EST. 2026
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          </motion.article>
        </motion.div>
      </motion.div>
    );
  },
);
FloatingPhilosophyPlate.displayName = 'FloatingPhilosophyPlate';

export const DesignPhilosophySection: React.FC<DesignPhilosophySectionProps> = ({ section }) => {
  const { state } = useCms();
  const isDesktop = useIsDesktop();
  const deckRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const brandName = (state.settings.logoText || 'ENCRIPTED').trim() || 'ENCRIPTED';

  const cards = useMemo(
    () => resolvePhilosophyCards(section).filter((c) => c.enabled),
    [section],
  );

  const allTags = useMemo(
    () => cards.map((c) => ({ number: c.number, tag: c.tag })),
    [cards],
  );

  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ['start end', 'end start'],
  });

  if (cards.length === 0) {
    return null;
  }

  const rawHeading = (section?.heading || 'BEYOND THE ORDINARY.').trim();
  const headingParts = rawHeading.split(' ');
  const finalWord = headingParts.length > 1 ? headingParts.pop() : '';
  const leadHeadline = headingParts.join(' ');

  const customBg =
    section?.backgroundColor &&
    section.backgroundColor !== '#F5F4F0' &&
    section.backgroundColor !== '#EAE1D5'
      ? section.backgroundColor
      : undefined;

  const focusCard = (cardId: string) => {
    setActiveCardId(cardId);
    const el = cardRefs.current[cardId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      aria-label="Design Philosophy"
      style={{
        backgroundColor: customBg ?? 'var(--color-background)',
        color: 'var(--color-text)',
        borderBottom: 'var(--border-width) solid var(--color-border)',
      }}
      className="cv-section relative w-full py-20 sm:py-24 lg:py-32 overflow-x-clip"
    >
      {/* Subtle Architectural Hairline Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 opacity-40"
      >
        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="h-full w-full grid grid-cols-4 border-x"
        >
          <div style={{ borderColor: 'var(--color-border)' }} className="border-r" />
          <div style={{ borderColor: 'var(--color-border)' }} className="border-r" />
          <div style={{ borderColor: 'var(--color-border)' }} className="border-r" />
          <div />
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 items-start">
          {/* LEFT COLUMN: Sticky Editorial Identity & Interactive Method Index */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: 'var(--color-accent)' }}
                  className="w-7 h-[1px] shrink-0"
                />
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-semibold tracking-[0.28em] uppercase"
                >
                  {section?.subtitle || `THE ${brandName} METHOD / EST. 2026`}
                </p>
              </div>

              <h2
                style={{ color: 'var(--color-heading)' }}
                className="font-editorial text-[clamp(2.8rem,5.2vw,4.5rem)] font-light leading-[0.94] tracking-[-0.02em] uppercase"
              >
                {leadHeadline}
                {finalWord && (
                  <>
                    <br />
                    <span className="italic font-normal">{finalWord}</span>
                  </>
                )}
              </h2>

              <p
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[14px] sm:text-[15px] leading-relaxed font-light max-w-sm"
              >
                {section?.description ||
                  'More than clothing. A perspective on contemporary style, thoughtful design and individual expression.'}
              </p>
            </motion.div>

            {/* Interactive Four-Pillar Index Rail */}
            <nav
              aria-label="Design philosophy pillars"
              style={{ borderColor: 'var(--color-border)' }}
              className="border-y divide-y"
            >
              {cards.map((card) => {
                const isSelected = activeCardId === card.id;
                return (
                  <button
                    key={`rail-${card.id}`}
                    type="button"
                    onMouseEnter={() => setActiveCardId(card.id)}
                    onMouseLeave={() => setActiveCardId(null)}
                    onClick={() => focusCard(card.id)}
                    style={{ borderColor: 'var(--color-border)' }}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left transition-opacity cursor-pointer group"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        style={{
                          backgroundColor: card.backgroundColor,
                          borderColor: 'var(--color-border)',
                        }}
                        className="w-2.5 h-2.5 border shrink-0"
                        aria-hidden="true"
                      />
                      <span
                        style={{ color: 'var(--color-accent)' }}
                        className="font-mono text-[10px] tracking-[0.18em]"
                      >
                        {card.number}
                      </span>
                      <span
                        style={{ color: 'var(--color-heading)' }}
                        className={`text-[11px] tracking-[0.2em] uppercase truncate transition-opacity ${
                          isSelected ? 'font-semibold opacity-100' : 'opacity-75 group-hover:opacity-100'
                        }`}
                      >
                        {card.tag}
                      </span>
                    </span>
                    <ArrowRight
                      style={{ color: 'var(--color-heading)' }}
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ${
                        isSelected ? 'translate-x-1 opacity-100' : 'opacity-40 group-hover:translate-x-1'
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Brand Story Link */}
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Link
                to={section?.ctaUrl || '/brand-story'}
                className="sf-btn-outline inline-flex items-center gap-2.5 px-6 py-3 text-[10.5px] font-medium tracking-[0.22em] uppercase"
              >
                <span>{section?.ctaText || 'EXPLORE BRAND STORY'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN: Overlapping Floating Editorial Cards Deck */}
          <div
            ref={deckRef}
            className="lg:col-span-8 flex flex-col gap-5 lg:gap-0 lg:py-4"
          >
            {cards.map((card, index) => (
              <FloatingPhilosophyPlate
                key={card.id}
                card={card}
                index={index}
                allTags={allTags}
                brandName={brandName}
                isDesktop={isDesktop}
                isActive={activeCardId === card.id}
                scrollYProgress={scrollYProgress}
                onHoverStart={() => setActiveCardId(card.id)}
                onHoverEnd={() => setActiveCardId((prev) => (prev === card.id ? null : prev))}
                cardRef={(el) => {
                  cardRefs.current[card.id] = el;
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
