import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
} from 'lucide-react';
import type { StorefrontTheme } from '../types/theme';
import type { AnnouncementBarConfig } from '../types/admin';
import { isDarkColor, themeToInlineStyle } from '../utils/themeUtils';
import { resolveAnnouncementBarConfig } from '../utils/announcementUtils';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import { getProductBadgeStyle } from '../../utils/badgeStyle';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface ThemeLivePreviewProps {
  theme: StorefrontTheme;
  viewport: PreviewViewport;
  announcementConfig?: AnnouncementBarConfig;
  highlightBanner?: boolean;
  onClickBanner?: () => void;
}

export const ThemeLivePreview: React.FC<ThemeLivePreviewProps> = ({
  theme,
  viewport,
  announcementConfig,
  highlightBanner = false,
  onClickBanner,
}) => {
  const { state, publishedProducts } = useCms();
  const [bannerSlideIdx, setBannerSlideIdx] = useState(0);

  const resolvedBanner = useMemo(() => {
    if (announcementConfig) return announcementConfig;
    const sec = state.homepagePublished.find((s) => s.type === 'announcement_bar');
    return resolveAnnouncementBarConfig(sec);
  }, [announcementConfig, state.homepagePublished]);

  const bannerSlides = useMemo(() => {
    const items = resolvedBanner.messages
      .filter((m) => m.enabled && m.text.trim())
      .map((m) => ({ id: m.id, text: m.text.trim() }));
    if (resolvedBanner.includeFreeShippingSlide) {
      items.push({
        id: 'preview-shipping',
        text: `COMPLIMENTARY EXPRESS DELIVERY ON ORDERS ABOVE ${formatINR(state.settings.freeShippingThreshold)}`,
      });
    }
    return items.length > 0
      ? items
      : [{ id: 'empty', text: 'WINTER 2026 — THE WINTER EDIT NOW LIVE' }];
  }, [resolvedBanner, state.settings.freeShippingThreshold]);

  const safeBannerIdx = bannerSlideIdx % bannerSlides.length;
  const activeBannerSlide = bannerSlides[safeBannerIdx];

  const sampleCategories = state.categories.filter((c) => c.visible).slice(0, 3);
  const sampleProducts = publishedProducts.slice(0, viewport === 'mobile' ? 2 : 3);
  const darkBg = isDarkColor(theme.colors.background);

  const containerWidthClass =
    viewport === 'mobile'
      ? 'max-w-[360px] mx-auto shadow-lg'
      : viewport === 'tablet'
        ? 'max-w-[700px] mx-auto shadow-md'
        : 'w-full';

  return (
    <div className="bg-[#E5E3DD] p-3 sm:p-5 border border-[#E8E6E1] overflow-x-auto">
      <div
        className={`${containerWidthClass} transition-all duration-300 border border-[#191919]/15 overflow-hidden`}
      >
        {/* Browser Chrome Frame */}
        <div className="h-8 bg-[#171717] px-3.5 flex items-center justify-between text-[10px] text-[#B4A99A]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-white/25" />
            <span className="w-2 h-2 rounded-full bg-white/25" />
            <span className="w-2 h-2 rounded-full bg-white/25" />
          </div>
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#F5F4F0]/80">
            encripted.in — {theme.name} ({viewport})
          </span>
          <span className="text-[9px] tracking-[0.16em] uppercase text-[#A99B89]">
            {darkBg ? 'DARK' : 'LIGHT'}
          </span>
        </div>

        {/* Storefront Preview Canvas Driven 100% by Theme CSS Variables */}
        <div
          style={themeToInlineStyle(theme)}
          data-btn-style={theme.components.buttonStyle}
          data-card-style={theme.components.productCardStyle}
          className="storefront-shell transition-colors duration-200 overflow-hidden"
        >
          {/* 1. Live Interactive Announcement Banner + Navbar */}
          {resolvedBanner.enabled ? (
            <div
              onClick={onClickBanner}
              title={onClickBanner ? 'Click to edit top announcement banner' : undefined}
              style={{
                backgroundColor: resolvedBanner.useThemeColors
                  ? 'var(--color-footer-bg)'
                  : resolvedBanner.backgroundColor,
                color: resolvedBanner.useThemeColors
                  ? 'var(--color-footer-text)'
                  : resolvedBanner.textColor,
              }}
              className={`px-3 sm:px-4 h-7 flex items-center justify-between gap-2 text-[8px] tracking-[0.2em] uppercase transition-colors ${
                onClickBanner ? 'cursor-pointer' : ''
              } ${highlightBanner ? 'ring-2 ring-inset ring-[#A99B89]' : ''}`}
            >
              {resolvedBanner.showSlideCounter && viewport === 'desktop' ? (
                <div
                  style={{
                    color: resolvedBanner.useThemeColors
                      ? 'var(--color-accent)'
                      : resolvedBanner.accentColor,
                  }}
                  className="flex items-center gap-1 w-16 text-[7px] shrink-0"
                >
                  <span>{String(safeBannerIdx + 1).padStart(2, '0')}</span>
                  <span className="w-2.5 h-[1px] bg-current opacity-40" />
                  <span>{String(bannerSlides.length).padStart(2, '0')}</span>
                </div>
              ) : (
                viewport === 'desktop' && <div className="w-16 shrink-0" />
              )}

              <div className="flex-1 flex items-center justify-center gap-1.5 min-w-0">
                {resolvedBanner.showArrows && bannerSlides.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setBannerSlideIdx(
                        (prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length,
                      );
                    }}
                    aria-label="Previous announcement slide"
                    style={{
                      color: resolvedBanner.useThemeColors
                        ? 'var(--color-accent)'
                        : resolvedBanner.accentColor,
                    }}
                    className="p-0.5 hover:opacity-100 opacity-80 cursor-pointer shrink-0"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                )}
                <span className="truncate text-center">{activeBannerSlide.text}</span>
                {resolvedBanner.showArrows && bannerSlides.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setBannerSlideIdx((prev) => (prev + 1) % bannerSlides.length);
                    }}
                    aria-label="Next announcement slide"
                    style={{
                      color: resolvedBanner.useThemeColors
                        ? 'var(--color-accent)'
                        : resolvedBanner.accentColor,
                    }}
                    className="p-0.5 hover:opacity-100 opacity-80 cursor-pointer shrink-0"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              {resolvedBanner.showUtilityLinks && viewport === 'desktop' ? (
                <div className="flex items-center gap-1.5 text-[7px] opacity-75 shrink-0">
                  <span>App</span>
                  <span>|</span>
                  <span>Track</span>
                  <span>|</span>
                  <span>Help</span>
                </div>
              ) : (
                viewport === 'desktop' && <div className="w-16 shrink-0" />
              )}
            </div>
          ) : (
            onClickBanner && (
              <button
                type="button"
                onClick={onClickBanner}
                className="w-full py-1 px-3 bg-[#EAE7E0] text-[#85817A] text-[8px] tracking-[0.18em] uppercase text-center border-b border-black/10 hover:text-[#191919] cursor-pointer"
              >
                Announcement Banner Hidden — Click to Enable
              </button>
            )
          )}

          <header
            style={{
              backgroundColor: 'var(--color-nav-bg)',
              color: 'var(--color-nav-text)',
              borderBottom: 'var(--border-width) solid var(--color-border)',
            }}
            className="px-4 sm:px-6 h-12 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-3.5">
              {viewport === 'mobile' ? (
                <Menu className="w-4 h-4" strokeWidth={1.6} />
              ) : (
                <div className="flex items-center gap-3 text-[9px] font-medium tracking-[0.18em] uppercase">
                  <span>MEN</span>
                  <span
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-background)',
                    }}
                    className="px-2 py-0.5 rounded-t-[6px]"
                  >
                    WOMEN
                  </span>
                  <span>KIDS</span>
                  {viewport === 'desktop' && <span>ACCESSORIES</span>}
                </div>
              )}
            </div>

            <span className="text-[13px] font-extrabold tracking-[0.26em] uppercase">
              {state.settings.logoText || 'ENCRIPTED'}
            </span>

            <div className="flex items-center gap-2.5">
              <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
              {viewport !== 'mobile' && <User className="w-3.5 h-3.5" strokeWidth={1.6} />}
              <Heart className="w-3.5 h-3.5" strokeWidth={1.6} />
              <div className="relative">
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-background)',
                  }}
                  className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 text-[7px] font-bold flex items-center justify-center"
                >
                  2
                </span>
              </div>
            </div>
          </header>

          {/* 2. Sample Hero Section */}
          <section
            style={{
              backgroundColor: 'var(--color-background)',
              borderBottom: 'var(--border-width) solid var(--color-border)',
            }}
            className="relative overflow-hidden"
          >
            <div className="absolute inset-0">
              <img
                src="/images/hero-model.jpg"
                alt="Hero preview"
                className="w-full h-full object-cover object-[70%_18%]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, var(--color-hero-veil-start) 0%, var(--color-hero-veil-mid) 52%, var(--color-hero-veil-end) 100%)',
                }}
              />
            </div>

            <div className={`relative z-10 ${viewport === 'mobile' ? 'p-5 py-9' : 'p-7 py-12'}`}>
              <p
                style={{ color: 'var(--color-accent)' }}
                className="text-[8px] font-semibold tracking-[0.28em] uppercase"
              >
                WINTER 2026 — THE WINTER EDIT
              </p>
              <h2
                style={{ color: 'var(--color-heading)' }}
                className={`sf-heading uppercase leading-[0.95] mt-2 ${
                  viewport === 'mobile' ? 'text-3xl' : 'text-4xl'
                }`}
              >
                THE ART OF <span className="italic">LAYERING.</span>
              </h2>
              <p
                style={{ color: 'var(--color-text)' }}
                className="text-[11px] mt-2.5 max-w-xs leading-relaxed opacity-85"
              >
                Architectural silhouettes sculpted in virgin wool and fine merino.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  className="sf-btn-primary px-4 py-2 text-[9px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-1.5"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  className="sf-btn-outline px-4 py-2 text-[9px] font-medium tracking-[0.2em] uppercase"
                >
                  Lookbook
                </button>
              </div>
            </div>
          </section>

          {/* 3. Sample Category Cards (Deep Olive / Earthy Ground) */}
          <section
            style={{
              backgroundColor: 'var(--color-category-bg)',
              color: 'var(--color-category-text)',
              borderBottom: 'var(--border-width) solid var(--color-border)',
            }}
            className="p-5 sm:p-6"
          >
            <div className="flex items-end justify-between mb-3.5">
              <div>
                <p
                  style={{ color: 'var(--color-tertiary)' }}
                  className="text-[8px] tracking-[0.26em] uppercase"
                >
                  THE WARDROBE
                </p>
                <h3
                  style={{ color: 'var(--color-category-text)' }}
                  className="sf-heading text-xl sm:text-2xl mt-0.5"
                >
                  Shop by Category
                </h3>
              </div>
              <span
                style={{ color: 'var(--color-category-muted)' }}
                className="text-[8px] tracking-[0.18em] uppercase"
              >
                3 EDITS
              </span>
            </div>

            <div
              className={`grid gap-2.5 ${
                viewport === 'mobile' ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              {sampleCategories.slice(0, viewport === 'mobile' ? 2 : 3).map((cat) => (
                <div
                  key={cat.id}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    borderRadius: 'var(--radius-card)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                  className="overflow-hidden"
                >
                  <div className="aspect-[4/5] bg-black/15 overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="px-2.5 py-2 flex items-center justify-between">
                    <span
                      style={{ color: 'var(--color-category-text)' }}
                      className="text-[9px] font-semibold tracking-[0.2em] uppercase"
                    >
                      {cat.name}
                    </span>
                    <ArrowRight
                      style={{ color: 'var(--color-tertiary)' }}
                      className="w-3 h-3"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Sample Product Cards & Component Controls (Soft Cream Ground + Semantic Badges) */}
          <section
            style={{ backgroundColor: 'var(--color-surface)' }}
            className="p-5 sm:p-6"
          >
            <div className="flex items-end justify-between mb-3.5">
              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[8px] tracking-[0.26em] uppercase"
                >
                  SIGNATURE SELECTION
                </p>
                <h3
                  style={{ color: 'var(--color-heading)' }}
                  className="sf-heading text-xl sm:text-2xl mt-0.5"
                >
                  Best of ENCRIPTED
                </h3>
              </div>
              <span
                style={{ color: 'var(--color-accent)' }}
                className="text-[8px] tracking-[0.18em] uppercase"
              >
                {theme.components.productCardStyle} cards
              </span>
            </div>

            <div
              className={`grid gap-3 ${
                viewport === 'mobile' ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              {sampleProducts.map((prod) => (
                <article key={prod.id} className="sf-product-card flex flex-col">
                  <div
                    style={{ backgroundColor: 'var(--color-surface-alt)' }}
                    className="sf-product-media relative aspect-[3/4] overflow-hidden"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover object-top"
                    />
                    {prod.badge && (
                      <span
                        style={getProductBadgeStyle(prod.badge)}
                        className="absolute top-2 left-2 px-1.5 py-0.5 text-[7px] font-semibold tracking-[0.14em] uppercase border"
                      >
                        {prod.badge}
                      </span>
                    )}
                  </div>
                  <div className="pt-2">
                    <p
                      style={{ color: 'var(--color-heading)' }}
                      className="text-[10px] font-medium truncate"
                    >
                      {prod.name}
                    </p>
                    <p
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[9px] truncate mt-0.5"
                    >
                      {prod.subtitle}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span
                        style={{ color: 'var(--color-heading)' }}
                        className="text-[10px] font-semibold"
                      >
                        {formatINR(prod.price)}
                      </span>
                      <div className="flex items-center gap-1">
                        {prod.colors.slice(0, 3).map((c) => (
                          <span
                            key={c.name}
                            className="w-2.5 h-2.5 rounded-full border border-black/20"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Interactive Controls Showcase (Inputs + Buttons) */}
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-card)',
                border: 'var(--border-width) solid var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
              className="mt-5 p-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5"
            >
              <input
                type="text"
                readOnly
                value="Search wool coats, merino knits..."
                className="sf-input flex-1 px-3 py-2 text-[10px]"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  className="sf-btn-primary px-3.5 py-2 text-[9px] font-medium tracking-[0.18em] uppercase"
                >
                  Add to Bag
                </button>
                <button
                  type="button"
                  className="sf-btn-outline px-3 py-2 text-[9px] font-medium tracking-[0.18em] uppercase"
                >
                  Save
                </button>
              </div>
            </div>
          </section>

          {/* 5. Sample Footer */}
          <footer
            style={{
              backgroundColor: 'var(--color-footer-bg)',
              color: 'var(--color-footer-text)',
              borderTop: 'var(--border-width) solid var(--color-border)',
            }}
            className="p-5 sm:p-6"
          >
            <div
              className={`grid gap-5 pb-4 border-b border-current/15 ${
                viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'
              }`}
            >
              <div className={viewport === 'mobile' ? '' : 'col-span-6'}>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[8px] tracking-[0.24em] uppercase"
                >
                  PRIVATE ACCESS
                </p>
                <p className="sf-heading text-lg mt-1">Join the ENCRIPTED List</p>
                <div className="mt-2.5 flex gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value="client@encripted.in"
                    style={{
                      borderRadius: 'var(--radius-input)',
                      borderColor: 'var(--color-footer-muted)',
                    }}
                    className="flex-1 bg-transparent border px-2.5 py-1.5 text-[9px] opacity-80"
                  />
                  <span
                    style={{
                      backgroundColor: 'var(--color-footer-text)',
                      color: 'var(--color-footer-bg)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="px-3 py-1.5 text-[8px] font-semibold tracking-[0.18em] uppercase flex items-center"
                  >
                    JOIN
                  </span>
                </div>
              </div>
              <div
                className={`grid grid-cols-2 gap-4 text-[9px] ${
                  viewport === 'mobile' ? '' : 'col-span-6'
                }`}
              >
                <div className="space-y-1 opacity-80">
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[8px] font-semibold tracking-[0.2em] uppercase opacity-100 mb-1.5"
                  >
                    SHOP
                  </p>
                  <p>Men</p>
                  <p>Women</p>
                  <p>Outerwear</p>
                </div>
                <div className="space-y-1 opacity-80">
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[8px] font-semibold tracking-[0.2em] uppercase opacity-100 mb-1.5"
                  >
                    CLIENT CARE
                  </p>
                  <p>Track Order</p>
                  <p>Shipping &amp; Returns</p>
                  <p>Size Guide</p>
                </div>
              </div>
            </div>
            <div className="pt-3 flex items-center justify-between text-[8px] tracking-[0.16em] uppercase opacity-70">
              <span>© 2026 ENCRIPTED</span>
              <span>INDIA — INR (₹)</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
