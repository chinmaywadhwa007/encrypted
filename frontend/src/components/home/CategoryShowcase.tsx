import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, Heart, Layers } from 'lucide-react';
import { getProductById } from '../../data/products';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import type { HomepageSection } from '../../admin/types/admin';

interface CategoryShowcaseProps {
  section?: HomepageSection;
}

export const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({ section }) => {
  const { setQuickViewProduct, toggleWishlist, isWishlisted } = useStore();
  const { state, publishedProducts } = useCms();

  const categories = useMemo(
    () =>
      [...state.categories]
        .filter((c) => c.visible)
        .sort((a, b) => a.order - b.order),
    [state.categories],
  );

  const customBg =
    section?.backgroundColor &&
    section.backgroundColor !== '#111111' &&
    section.backgroundColor !== '#4A4638'
      ? section.backgroundColor
      : undefined;

  const desktopGridCols =
    categories.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3';

  return (
    <section
      style={{
        backgroundColor: customBg ?? 'var(--color-category-bg)',
        color: 'var(--color-category-text)',
      }}
      className="cv-section w-full py-16 md:py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-14 lg:mb-16">
          <div>
            <p
              style={{ color: 'var(--color-tertiary)' }}
              className="text-[10px] tracking-[0.28em] uppercase"
            >
              {section?.subtitle || 'WINTER 2026 — THE WARDROBE'}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-light mt-2 md:mt-3 tracking-tight">
              {section?.heading || 'Shop by Category'}
            </h2>
          </div>
          <p
            style={{ color: 'var(--color-category-muted)' }}
            className="text-[12px] sm:text-[13px] max-w-sm leading-relaxed"
          >
            {section?.description ||
              'Monochromatic silhouettes sculpted for men, women, and kids—crafted in natural wool, fine merino, and heavyweight cotton.'}
          </p>
        </div>

        {/* Mobile: Asymmetric 2-Col Bento Collage for top 3 + 2-Col continuation | Desktop: Dynamic 3/4-Column Grid */}
        <div className={`grid grid-cols-2 ${desktopGridCols} gap-2.5 sm:gap-4 md:gap-6 lg:gap-8`}>
          {categories.map((cat, idx) => {
            const featuredProduct =
              publishedProducts.find((p) => p.id === cat.featuredProductId) ??
              getProductById(cat.featuredProductId);
            const wishlisted = featuredProduct ? isWishlisted(featuredProduct.id) : false;
            const title = cat.name.toUpperCase();
            const ctaLabel = section?.ctaText || 'SHOP NOW';

            // On mobile (< md): first 3 cards form the asymmetric bento collage; additional categories flow cleanly below in 2-col rows
            const mobilePlacement =
              categories.length >= 3 && idx === 0
                ? 'col-start-1 row-start-1 md:col-auto md:row-auto'
                : categories.length >= 3 && idx === 1
                  ? 'col-start-2 row-start-1 row-span-2 md:col-auto md:row-auto md:row-span-1'
                  : categories.length >= 3 && idx === 2
                    ? 'col-start-1 row-start-2 md:col-auto md:row-auto'
                    : '';

            const isTallMobileTile = categories.length >= 3 && idx === 1;

            return (
              <motion.article
                key={cat.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-card)',
                }}
                className={`${mobilePlacement} group relative flex flex-col h-full bg-white/[0.04] border border-white/12 p-0 overflow-hidden transition-[transform,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 md:hover:-translate-y-1.5 hover:border-white/50`}
              >
                {/* Media Box with GPU Scale Lift + Right-to-Left Sliding Window Reveal */}
                <div
                  className={`relative p-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[0.96] ${
                    isTallMobileTile ? 'flex-1 flex flex-col md:flex-none' : ''
                  }`}
                >
                  <div
                    style={{ backgroundColor: 'var(--color-footer-bg)' }}
                    className={`relative w-full overflow-hidden ${
                      isTallMobileTile
                        ? 'flex-1 min-h-[260px] md:flex-none md:aspect-[3/4]'
                        : 'aspect-[4/5] md:aspect-[3/4]'
                    }`}
                  >
                    <Link
                      to={`/shop/${cat.slug}`}
                      aria-label={`Explore ${title} Winter 2026`}
                      className="block relative w-full h-full overflow-hidden"
                    >
                      {/* Default Editorial Portrait — natural earthy tones */}
                      <img
                        src={cat.image}
                        alt={`${title} Winter 2026`}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] translate-x-0 group-hover:-translate-x-[18%]"
                      />

                      {/* Sliding Window Pane — sweeps cleanly from RIGHT to LEFT */}
                      <div className="absolute inset-0 overflow-hidden translate-x-full group-hover:translate-x-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] border-l border-transparent group-hover:border-[#F5F0E8]/45">
                        <img
                          src={cat.hoverBanner || cat.image}
                          alt={`${title} Winter 2026 Alternate Look`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] -translate-x-[18%] scale-[1.04] group-hover:translate-x-0 group-hover:scale-100"
                        />
                      </div>
                    </Link>

                    {/* Top-Left Dynamic Look Indicator */}
                    <div className="pointer-events-none absolute top-2 left-2 md:top-3.5 md:left-3.5 z-10 flex items-center gap-2">
                      <span
                        style={{
                          backgroundColor: 'var(--color-footer-bg)',
                          color: 'var(--color-footer-text)',
                        }}
                        className="opacity-90 border border-white/15 px-1.5 py-0.5 md:px-2.5 md:py-1 text-[8px] md:text-[9px] tracking-[0.2em] uppercase"
                      >
                        <span className="group-hover:hidden">LOOK 01</span>
                        <span className="hidden group-hover:inline">LOOK 02</span>
                      </span>
                    </div>

                    {/* Top-Right Wishlist Heart */}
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
                          backgroundColor: 'var(--color-footer-bg)',
                          color: 'var(--color-footer-text)',
                        }}
                        className="absolute top-2 right-2 md:top-3.5 md:right-3.5 z-10 w-7 h-7 md:w-9 md:h-9 opacity-90 hover:opacity-100 border border-white/20 flex items-center justify-center transition-opacity cursor-pointer"
                      >
                        <Heart
                          className="w-3.5 h-3.5 md:w-4 md:h-4 transition-transform active:scale-90"
                          strokeWidth={1.6}
                          fill={wishlisted ? 'currentColor' : 'none'}
                        />
                      </button>
                    )}

                    {/* Floating Bottom-Right Split Action Bar (Desktop Hover) */}
                    <div
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-heading)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="hidden md:flex absolute right-0 bottom-0 z-20 items-stretch border-t border-l shadow-[0_12px_30px_rgba(48,41,35,0.28)] opacity-0 translate-x-4 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto transition-[opacity,transform] duration-400 delay-75 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      <Link
                        to={`/shop/${cat.slug}`}
                        className="flex items-center gap-2 px-4 py-3 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-70 transition-opacity"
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
                          className="flex items-center gap-2 px-4 py-3 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-70 transition-opacity cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 opacity-80" strokeWidth={1.6} />
                          <span>Quick View</span>
                        </button>
                      ) : (
                        <Link
                          to="/lookbook"
                          className="flex items-center gap-2 px-4 py-3 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-70 transition-opacity"
                        >
                          <Eye className="w-3.5 h-3.5 opacity-80" strokeWidth={1.6} />
                          <span>Lookbook</span>
                        </Link>
                      )}
                    </div>

                    {/* Compact Mobile Quick View Pill on Bottom-Right */}
                    {featuredProduct && (
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(featuredProduct)}
                        aria-label={`Quick view ${title}`}
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-heading)',
                          borderColor: 'var(--color-border)',
                        }}
                        className="md:hidden absolute right-2 bottom-2 z-20 w-7 h-7 border flex items-center justify-center shadow-sm cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Editorial Footer Details Below Frame */}
                <div className="px-3 py-3 md:px-6 md:py-6 lg:px-7 lg:py-7 flex items-end justify-between gap-2 md:gap-4 border-t border-white/12">
                  <div className="min-w-0">
                    <span
                      style={{ color: 'var(--color-tertiary)' }}
                      className="block text-[8px] md:text-[9px] tracking-[0.22em] md:tracking-[0.26em] uppercase mb-1"
                    >
                      {String(idx + 1).padStart(2, '0')} / EDIT
                    </span>
                    <Link to={`/shop/${cat.slug}`} className="block">
                      <h3 className="text-sm sm:text-base md:text-xl lg:text-2xl font-semibold tracking-[0.18em] md:tracking-[0.22em] uppercase text-[#F5F0E8] group-hover:opacity-80 transition-opacity">
                        {title}
                      </h3>
                    </Link>
                    <p
                      style={{ color: 'var(--color-category-muted)' }}
                      className="text-[10px] sm:text-[11px] md:text-[13px] mt-1 font-light line-clamp-1"
                    >
                      {cat.description}
                    </p>
                  </div>

                  <Link
                    to={`/shop/${cat.slug}`}
                    aria-label={`${ctaLabel} ${title}`}
                    className="inline-flex items-center gap-1.5 md:gap-2 text-[9px] md:text-[10px] font-medium tracking-[0.18em] md:tracking-[0.22em] uppercase text-[#F5F0E8] shrink-0 border-b border-[#F5F0E8]/45 pb-0.5 md:pb-1 group-hover:border-[#F5F0E8] transition-colors"
                  >
                    <span className="hidden sm:inline">{ctaLabel}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
