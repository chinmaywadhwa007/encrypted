import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Eye, Heart, Layers } from 'lucide-react';
import { getProductById } from '../../data/products';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import type { HomepageSection } from '../../admin/types/admin';

interface ShopByCollectionProps {
  section?: HomepageSection;
}

export const ShopByCollection: React.FC<ShopByCollectionProps> = ({ section }) => {
  const { setQuickViewProduct, toggleWishlist, isWishlisted } = useStore();
  const { state, publishedProducts } = useCms();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isUserInteracting, setIsUserInteracting] = useState(false);

  const collections = useMemo(
    () =>
      [...state.collections]
        .filter((c) => c.published)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.collections],
  );

  const scrollToSlide = (index: number) => {
    const container = trackRef.current;
    if (!container) return;
    const cards = container.querySelectorAll<HTMLElement>('[data-collection-card]');
    const targetCard = cards[index];
    if (!targetCard) return;
    container.scrollTo({
      left: targetCard.offsetLeft - container.offsetLeft,
      behavior: 'smooth',
    });
    setActiveSlide(index);
  };

  const stepSlide = (dir: 1 | -1) => {
    if (collections.length === 0) return;
    const next = (activeSlide + dir + collections.length) % collections.length;
    scrollToSlide(next);
  };

  // RAF-throttled scroll handler to prevent layout thrashing during mobile swipes
  const handleScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const container = trackRef.current;
      if (!container) return;
      const cards = Array.from(
        container.querySelectorAll<HTMLElement>('[data-collection-card]'),
      );
      if (cards.length === 0) return;

      const scrollLeft = container.scrollLeft;
      let closestIdx = 0;
      let minDistance = Number.POSITIVE_INFINITY;

      cards.forEach((card, i) => {
        const dist = Math.abs(card.offsetLeft - container.offsetLeft - scrollLeft);
        if (dist < minDistance) {
          minDistance = dist;
          closestIdx = i;
        }
      });
      setActiveSlide((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  };

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  // Gentle right-to-left auto-advance on mobile viewports until interacted with
  useEffect(() => {
    if (isUserInteracting || collections.length === 0) return;
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    if (!mediaQuery.matches) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % collections.length;
        const container = trackRef.current;
        if (container) {
          const cards = container.querySelectorAll<HTMLElement>('[data-collection-card]');
          const targetCard = cards[next];
          if (targetCard) {
            container.scrollTo({
              left: targetCard.offsetLeft - container.offsetLeft,
              behavior: 'smooth',
            });
          }
        }
        return next;
      });
    }, 4200);

    return () => window.clearInterval(timer);
  }, [isUserInteracting, collections.length]);

  const customBg =
    section?.backgroundColor &&
      section.backgroundColor !== '#F5F4F0' &&
      section.backgroundColor !== '#EAE1D5'
      ? section.backgroundColor
      : undefined;

  return (
    <section
      style={{
        backgroundColor: customBg ?? 'var(--color-background)',
        color: 'var(--color-text)',
        borderBottom: 'var(--border-width) solid var(--color-border)',
      }}
      className="cv-section w-full py-20 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 md:mb-14 lg:mb-16">
          <div>
            <p
              style={{ color: 'var(--color-accent)' }}
              className="text-[10px] tracking-[0.28em] uppercase"
            >
              {section?.subtitle || 'CURATED WINTER EDITS'}
            </p>
            <h2
              style={{ color: 'var(--color-heading)' }}
              className="font-editorial text-4xl sm:text-5xl font-light mt-3 tracking-tight"
            >
              {section?.heading || 'Shop by Collection'}
            </h2>
          </div>

          {/* Desktop View All Link */}
          <Link
            to={section?.ctaUrl || '/shop'}
            style={{ color: 'var(--color-heading)' }}
            className="hidden md:inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase editorial-link"
          >
            {section?.ctaText || 'VIEW ALL'}
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </Link>

          {/* Mobile Carousel Top Controls Bar */}
          <div className="flex md:hidden items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase">
              <span style={{ color: 'var(--color-heading)' }} className="font-semibold">
                0{activeSlide + 1}
              </span>
              <span style={{ backgroundColor: 'var(--color-border)' }} className="w-4 h-[1px]" />
              <span style={{ color: 'var(--color-text-muted)' }}>0{collections.length}</span>
              <span style={{ color: 'var(--color-accent)' }} className="ml-2 text-[9px] tracking-[0.18em]">
                SWIPE ←
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsUserInteracting(true);
                  stepSlide(-1);
                }}
                aria-label="Previous collection"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-heading)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="w-8 h-8 border flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsUserInteracting(true);
                  stepSlide(1);
                }}
                aria-label="Next collection"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-heading)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="w-8 h-8 border flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: Right-to-Left Swipeable Carousel | Desktop: 4-Column Grid */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onTouchStart={() => setIsUserInteracting(true)}
          onMouseDown={() => setIsUserInteracting(true)}
          className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-smooth no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0"
        >
          {collections.map((tile, idx) => {
            const featuredProduct =
              publishedProducts.find((p) => p.id === tile.featuredProductId) ??
              getProductById(tile.featuredProductId);
            const wishlisted = featuredProduct ? isWishlisted(featuredProduct.id) : false;

            return (
              <motion.article
                key={tile.slug}
                data-collection-card
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  backgroundColor:
                    idx % 2 === 0 ? 'var(--color-surface)' : 'var(--color-surface-alt)',
                  borderRadius: 'var(--radius-card)',
                  border: 'var(--border-width) solid var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                }}
                className="group w-[80vw] max-w-[310px] md:w-auto md:max-w-none shrink-0 snap-start flex flex-col overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
              >
                {/* Inset Gallery Frame + Right-to-Left Sliding Window Reveal */}
                <div className="p-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.97]">
                  <div
                    style={{ backgroundColor: 'var(--color-surface-alt)' }}
                    className="relative aspect-[3/4] w-full overflow-hidden"
                  >
                    <Link
                      to={`/collection/${tile.slug}`}
                      aria-label={`Explore ${tile.name}`}
                      className="block relative w-full h-full overflow-hidden"
                    >
                      {/* Default Editorial Photo — natural tones */}
                      <img
                        src={tile.coverImage}
                        alt={tile.name}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] translate-x-0 group-hover:-translate-x-[18%]"
                      />

                      {/* Sliding Window Pane — sweeps cleanly from RIGHT to LEFT */}
                      <div
                        style={{ borderColor: 'var(--color-border)' }}
                        className="absolute inset-0 overflow-hidden translate-x-full group-hover:translate-x-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] border-l"
                      >
                        <img
                          src={tile.featuredImage || tile.coverImage}
                          alt={`${tile.name} Featured Piece`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] -translate-x-[18%] scale-[1.04] group-hover:translate-x-0 group-hover:scale-100"
                        />
                      </div>
                    </Link>

                    {/* Top-Left Number & Look Indicator */}
                    <span
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-heading)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="pointer-events-none absolute top-3.5 left-3.5 z-10 text-[10px] font-medium tracking-[0.2em] px-2.5 py-1 border"
                    >
                      <span className="group-hover:hidden">{tile.number}</span>
                      <span className="hidden group-hover:inline">{tile.number} / EDIT</span>
                    </span>

                    {/* Top-Right Wishlist Heart (with Fly-to-Wishlist flight) */}
                    {featuredProduct && (
                      <button
                        type="button"
                        onClick={(e) => toggleWishlist(featuredProduct.id, e.currentTarget)}
                        aria-label={
                          wishlisted
                            ? `Remove ${featuredProduct.name} from wishlist`
                            : `Save ${featuredProduct.name} to wishlist`
                        }
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-heading)',
                          borderColor: 'var(--color-border)',
                        }}
                        className="absolute top-3.5 right-3.5 z-10 w-9 h-9 border flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer"
                      >
                        <Heart
                          className="w-4 h-4 transition-transform active:scale-90"
                          strokeWidth={1.6}
                          fill={wishlisted ? 'currentColor' : 'none'}
                        />
                      </button>
                    )}

                    {/* Floating Bottom-Right Split Action Bar (Slides in Right to Left) */}
                    <div
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-heading)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="absolute right-0 bottom-0 z-20 flex items-stretch border-t border-l shadow-[0_12px_28px_rgba(48,41,35,0.18)] opacity-0 translate-x-4 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto transition-[opacity,transform] duration-400 delay-75 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      <Link
                        to={`/collection/${tile.slug}`}
                        className="flex items-center gap-1.5 px-3 py-2.5 text-[10px] font-medium tracking-[0.14em] uppercase hover:opacity-70 transition-opacity"
                      >
                        <Layers className="w-3.5 h-3.5 opacity-80" strokeWidth={1.6} />
                        <span>Similar</span>
                      </Link>
                      <span
                        style={{ backgroundColor: 'var(--color-border)' }}
                        className="w-[1px] my-2"
                        aria-hidden="true"
                      />
                      {featuredProduct ? (
                        <button
                          type="button"
                          onClick={() => setQuickViewProduct(featuredProduct)}
                          className="flex items-center gap-1.5 px-3 py-2.5 text-[10px] font-medium tracking-[0.14em] uppercase hover:opacity-70 transition-opacity cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 opacity-80" strokeWidth={1.6} />
                          <span>Quick View</span>
                        </button>
                      ) : (
                        <Link
                          to={`/collection/${tile.slug}`}
                          className="flex items-center gap-1.5 px-3 py-2.5 text-[10px] font-medium tracking-[0.14em] uppercase hover:opacity-70 transition-opacity"
                        >
                          <Eye className="w-3.5 h-3.5 opacity-80" strokeWidth={1.6} />
                          <span>View</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Editorial Footer Details */}
                <div className="pt-5 pb-4 px-4 flex-1 flex flex-col justify-between transition-all duration-400">
                  <div>
                    <Link to={`/collection/${tile.slug}`} className="block">
                      <h3
                        style={{ color: 'var(--color-heading)' }}
                        className="text-[13px] font-semibold tracking-[0.18em] uppercase"
                      >
                        {tile.name}
                      </h3>
                    </Link>
                    <p
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[13px] mt-1.5 font-light"
                    >
                      {tile.subtitle}
                    </p>
                  </div>

                  <Link
                    to={`/collection/${tile.slug}`}
                    style={{ color: 'var(--color-heading)' }}
                    className="mt-5 pb-1 flex items-center justify-between text-[10px] font-medium tracking-[0.22em] uppercase"
                  >
                    <span>{tile.cta}</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Mobile Progress Indicators + Dedicated VIEW ALL Button */}
        <div className="mt-6 md:hidden space-y-5">
          <div className="flex items-center gap-2" role="tablist" aria-label="Collection slides">
            {collections.map((tile, idx) => (
              <button
                key={tile.slug}
                type="button"
                aria-label={`Go to ${tile.name}`}
                onClick={() => {
                  setIsUserInteracting(true);
                  scrollToSlide(idx);
                }}
                style={{
                  backgroundColor:
                    idx === activeSlide ? 'var(--color-primary)' : 'var(--color-border)',
                }}
                className={`h-[2px] transition-all duration-300 cursor-pointer ${idx === activeSlide ? 'flex-[2]' : 'flex-1'
                  }`}
              />
            ))}
          </div>

          <Link
            to="/shop"
            className="sf-btn-primary w-full inline-flex items-center justify-center gap-3 py-4 px-6 text-[11px] font-medium tracking-[0.24em] uppercase"
          >
            <span>VIEW ALL COLLECTIONS</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    </section>
  );
};
