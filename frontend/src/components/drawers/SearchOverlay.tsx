import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import type { AdminProduct } from '../../admin/types/admin';

const POPULAR_SEARCHES = [
  'Wool Coats',
  'Merino Knitwear',
  'Puffer Jackets',
  'Turtlenecks',
  'Cashmere',
  'Cardigans',
];

const FEATURED_PRIORITY_SLUGS = [
  'premium-knitted-sweater',
  'essential-puffer-jacket',
  'relaxed-fit-hoodie',
  'classic-turtleneck',
];

function stemToken(token: string): string {
  const t = token.toLowerCase().trim();
  if (t.length > 4 && t.endsWith('ies')) return `${t.slice(0, -3)}y`;
  if (t.length > 3 && t.endsWith('es') && !t.endsWith('ees')) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

function tokenize(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

function scoreProductMatch(product: AdminProduct, query: string): number {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return 0;

  const name = product.name.toLowerCase();
  const subtitle = product.subtitle.toLowerCase();
  const department = product.department.toLowerCase();
  const collectionsText = [product.collection, ...(product.collections ?? [])]
    .join(' ')
    .replace(/-/g, ' ')
    .toLowerCase();
  const tagsText = (product.tags ?? []).join(' ').toLowerCase();
  const material = (product.material ?? product.composition ?? '').toLowerCase();
  const description = (product.description ?? '').toLowerCase();

  const haystack = `${name} ${subtitle} ${department} ${collectionsText} ${tagsText} ${material} ${description}`;
  const tokens = tokenize(cleaned);

  // Every search token (or its singular stem) must match somewhere in the product's searchable fields
  const allTokensMatch = tokens.every((tok) => {
    const stemmed = stemToken(tok);
    return haystack.includes(tok) || haystack.includes(stemmed);
  });

  if (!allTokensMatch) return 0;

  let score = 10;
  if (name === cleaned) score += 100;
  if (name.includes(cleaned)) score += 60;
  for (const tok of tokens) {
    const stemmed = stemToken(tok);
    if (name.includes(tok) || name.includes(stemmed)) score += 30;
    if (department.includes(tok) || department.includes(stemmed)) score += 20;
    if (collectionsText.includes(tok) || collectionsText.includes(stemmed)) score += 18;
    if (tagsText.includes(tok) || tagsText.includes(stemmed)) score += 16;
    if (subtitle.includes(tok) || subtitle.includes(stemmed)) score += 14;
    if (material.includes(tok) || material.includes(stemmed)) score += 10;
  }
  return score;
}

const HighlightMatch: React.FC<{
  text: string;
  query: string;
  highlightBg: string;
}> = ({ text, query, highlightBg }) => {
  const tokens = useMemo(() => {
    const raw = tokenize(query);
    const expanded = new Set<string>();
    raw.forEach((tok) => {
      if (tok.length >= 2) {
        expanded.add(tok);
        const stemmed = stemToken(tok);
        if (stemmed.length >= 2) expanded.add(stemmed);
      }
    });
    return Array.from(expanded).sort((a, b) => b.length - a.length);
  }, [query]);

  if (tokens.length === 0) return <>{text}</>;

  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) => {
        const isMatch = tokens.some((tok) => part.toLowerCase() === tok.toLowerCase());
        return isMatch ? (
          <mark
            key={`${part}-${idx}`}
            style={{ backgroundColor: highlightBg, color: 'inherit' }}
            className="px-0.5 rounded-[2px] font-medium underline decoration-current/35 underline-offset-2"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={`${part}-${idx}`}>{part}</React.Fragment>
        );
      })}
    </>
  );
};

export const SearchOverlay: React.FC = () => {
  const { isSearchOpen, closeSearch } = useStore();
  const { publishedProducts } = useCms();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [navBottom, setNavBottom] = useState(104);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Consume centralized global storefront design tokens across every theme preset
  const palette = useMemo(
    () => ({
      bg: 'var(--color-surface)',
      heading: 'var(--color-heading)',
      text: 'var(--color-text)',
      muted: 'var(--color-text-muted)',
      accent: 'var(--color-accent)',
      border: 'var(--color-border)',
      borderStrong: 'var(--color-primary)',
      pillBg: 'var(--color-background)',
      pillHoverBorder: 'var(--color-primary)',
      mediaBg: 'var(--color-surface-alt)',
      highlightBg: 'color-mix(in srgb, var(--color-accent) 22%, transparent)',
    }),
    [],
  );

  // Measure sticky navbar bottom & mobile breakpoint right before painting so desktop dropdown aligns directly below navbar
  useLayoutEffect(() => {
    if (!isSearchOpen) return;

    const measure = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileViewport(mobile);
      const header = document.querySelector('header');
      if (header) {
        const rect = header.getBoundingClientRect();
        setNavBottom(Math.max(0, Math.round(rect.bottom)));
      } else {
        setNavBottom(68);
      }
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isSearchOpen]);

  // Debounce search query (150ms) for smooth, zero-jank real-time filtering
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setDebouncedQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Auto-focus input, prevent background scrolling, and bind Escape + outside click
  useEffect(() => {
    if (!isSearchOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 45);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      // Avoid flicker if clicking the navbar's own search icon
      if (target.closest('button[aria-label="Search collection"]')) return;
      closeSearch();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isSearchOpen, closeSearch]);

  // Default 4 featured winter pieces prioritized to match editorial examples
  const featuredProducts = useMemo(() => {
    const picked: AdminProduct[] = [];
    for (const slug of FEATURED_PRIORITY_SLUGS) {
      const found = publishedProducts.find((p) => p.slug === slug);
      if (found) picked.push(found);
    }
    for (const p of publishedProducts) {
      if (picked.length >= 4) break;
      if (!picked.some((existing) => existing.id === p.id)) {
        picked.push(p);
      }
    }
    return picked.slice(0, 4);
  }, [publishedProducts]);

  // Ranked multi-field search results
  const searchResults = useMemo(() => {
    if (!debouncedQuery) return [];
    return publishedProducts
      .map((product) => ({ product, score: scoreProductMatch(product, debouncedQuery) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.product);
  }, [publishedProducts, debouncedQuery]);

  // Adaptive suggestions when user types (matching popular queries + matching departments/tags)
  const adaptiveSuggestions = useMemo(() => {
    if (!debouncedQuery) return POPULAR_SEARCHES;
    const lower = debouncedQuery.toLowerCase();
    const stemmed = stemToken(lower);

    const dynamicSet = new Set<string>();
    POPULAR_SEARCHES.forEach((term) => {
      if (
        term.toLowerCase().includes(lower) ||
        term.toLowerCase().includes(stemmed) ||
        lower.includes(stemToken(term.split(' ')[0]))
      ) {
        dynamicSet.add(term);
      }
    });

    searchResults.slice(0, 6).forEach((prod) => {
      const deptLabel = prod.department.charAt(0).toUpperCase() + prod.department.slice(1);
      dynamicSet.add(deptLabel);
      (prod.tags ?? []).slice(0, 2).forEach((tag) => dynamicSet.add(tag));
    });

    const list = Array.from(dynamicSet).slice(0, 6);
    return list.length > 0 ? list : POPULAR_SEARCHES.slice(0, 4);
  }, [debouncedQuery, searchResults]);

  const isSearching = debouncedQuery.length > 0;
  const displayedProducts = isSearching ? searchResults.slice(0, 4) : featuredProducts;

  const handleSelectSuggestion = (term: string) => {
    setQuery(term);
    setDebouncedQuery(term);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setQuery('');
    setDebouncedQuery('');
    inputRef.current?.focus();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const immediate = query.trim();
    if (!immediate) {
      closeSearch();
      navigate('/shop');
      return;
    }
    setDebouncedQuery(immediate);
    const ranked = publishedProducts
      .map((p) => ({ p, score: scoreProductMatch(p, immediate) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (ranked.length === 1) {
      closeSearch();
      navigate(`/product/${ranked[0].p.slug}`);
    } else if (ranked.length > 1) {
      closeSearch();
      navigate(`/product/${ranked[0].p.slug}`);
    }
  };

  const handleProductClick = () => {
    closeSearch();
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          {/* Subtle Editorial Backdrop Below Navbar (Desktop) / Full Screen (Mobile) */}
          <motion.div
            key="search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={closeSearch}
            aria-hidden="true"
            style={{ top: isMobileViewport ? 0 : `${navBottom}px` }}
            className="fixed inset-x-0 bottom-0 bg-[#111111]/38 backdrop-blur-[2px] z-[45]"
          />

          {/* Luxury Full-Width Dropdown (Desktop) / Full-Screen Drawer (Mobile) */}
          <motion.div
            key="search-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search ENCRIPTED catalog"
            initial={{ opacity: 0, y: isMobileViewport ? 12 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: isMobileViewport ? 10 : -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
              top: isMobileViewport ? 0 : `${navBottom}px`,
              backgroundColor: palette.bg,
              color: palette.text,
              borderBottom: isMobileViewport ? 'none' : `1px solid ${palette.border}`,
              boxShadow: isMobileViewport ? 'none' : '0 24px 48px rgba(17, 17, 17, 0.08)',
            }}
            className={
              isMobileViewport
                ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto'
                : 'fixed inset-x-0 z-50 max-h-[calc(100vh-88px)] overflow-y-auto'
            }
          >
            <div className="w-full max-w-[1440px] mx-auto px-5 md:px-[5.5vw] py-6 md:py-7">
              {/* Mobile Top Eyebrow */}
              <div className="flex md:hidden items-center justify-between mb-4">
                <span
                  style={{ color: palette.accent }}
                  className="text-[10px] font-medium tracking-[0.26em] uppercase"
                >
                  SEARCH ARCHIVE
                </span>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search overlay"
                  style={{ color: palette.heading }}
                  className="text-[10px] font-medium tracking-[0.2em] uppercase opacity-75 hover:opacity-100 cursor-pointer"
                >
                  ESC
                </button>
              </div>

              {/* 1. Focal Search Input */}
              <form onSubmit={handleFormSubmit} className="relative">
                <div
                  style={{ borderBottomColor: palette.border }}
                  className="relative flex items-center gap-3.5 sm:gap-4 pb-3.5 border-b"
                >
                  <Search
                    style={{ color: isFocused ? palette.heading : palette.muted }}
                    className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0 transition-colors duration-200"
                    strokeWidth={1.35}
                  />

                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search coats, merino knitwear, winter accessories..."
                    aria-label="Search products"
                    style={{ color: palette.heading }}
                    className="flex-1 min-w-0 bg-transparent text-[19px] sm:text-[23px] lg:text-[25px] font-light tracking-[-0.015em] placeholder:opacity-45 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />

                  {query && (
                    <button
                      type="button"
                      onClick={handleClear}
                      style={{ color: palette.muted }}
                      className="shrink-0 text-[10px] font-medium tracking-[0.2em] uppercase hover:opacity-100 opacity-80 transition-opacity px-1.5 py-1 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={closeSearch}
                    aria-label="Close search"
                    style={{ color: palette.heading }}
                    className="shrink-0 p-1.5 -mr-1.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.35} />
                  </button>

                  {/* Smooth Focus Hairline Indicator */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: palette.borderStrong }}
                    className={`pointer-events-none absolute left-0 right-0 -bottom-[1px] h-[1.5px] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isFocused ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </div>
              </form>

              {/* 2. Popular / Adaptive Suggestions Row */}
              <div className="mt-4 flex flex-col md:flex-row md:items-center gap-2.5 md:gap-4">
                <span
                  style={{ color: palette.accent }}
                  className="text-[10px] font-medium tracking-[0.22em] uppercase shrink-0"
                >
                  {isSearching ? 'RELATED FILTERS' : 'POPULAR SEARCHES'}
                </span>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar md:flex-wrap pb-0.5 md:pb-0 -mx-5 px-5 md:mx-0 md:px-0">
                  {adaptiveSuggestions.map((term) => {
                    const isActiveTerm = term.toLowerCase() === debouncedQuery.toLowerCase();
                    return (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleSelectSuggestion(term)}
                        style={{
                          backgroundColor: isActiveTerm ? palette.borderStrong : palette.pillBg,
                          color: isActiveTerm ? palette.bg : palette.text,
                          borderColor: isActiveTerm ? palette.borderStrong : palette.border,
                        }}
                        className="shrink-0 rounded-full px-3.5 py-1 border text-[11px] font-normal tracking-[0.03em] hover:border-current transition-colors duration-200 whitespace-nowrap cursor-pointer"
                      >
                        {term}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Editorial Product Section / Live Search Results */}
              <div className="mt-6 md:mt-7">
                <div
                  style={{ borderBottomColor: palette.border }}
                  className="flex items-center justify-between gap-4 pb-3 mb-4 border-b"
                >
                  <p
                    style={{ color: palette.muted }}
                    className="text-[10px] font-medium tracking-[0.22em] uppercase truncate"
                  >
                    {isSearching ? (
                      <>
                        {searchResults.length}{' '}
                        {searchResults.length === 1 ? 'RESULT' : 'RESULTS'} FOR “
                        <span style={{ color: palette.heading }}>{debouncedQuery}</span>”
                      </>
                    ) : (
                      'DISCOVER THE WINTER EDIT'
                    )}
                  </p>

                  {isSearching && searchResults.length > 4 ? (
                    <Link
                      to="/shop"
                      onClick={handleProductClick}
                      style={{ color: palette.heading }}
                      className="group shrink-0 inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:opacity-70 transition-opacity"
                    >
                      <span className="editorial-link">VIEW ALL ({searchResults.length})</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        strokeWidth={1.4}
                      />
                    </Link>
                  ) : (
                    <Link
                      to="/shop"
                      onClick={handleProductClick}
                      style={{ color: palette.heading }}
                      className="group shrink-0 inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:opacity-70 transition-opacity"
                    >
                      <span className="editorial-link">VIEW ALL</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        strokeWidth={1.4}
                      />
                    </Link>
                  )}
                </div>

                {/* Results Grid or Editorial Empty State */}
                {isSearching && searchResults.length === 0 ? (
                  <div className="py-10 md:py-12 text-center max-w-md mx-auto">
                    <p
                      style={{ color: palette.heading }}
                      className="font-editorial text-2xl sm:text-3xl font-light"
                    >
                      No garments found for “{debouncedQuery}”
                    </p>
                    <p
                      style={{ color: palette.muted }}
                      className="text-[13px] mt-2 leading-relaxed font-light"
                    >
                      Try searching by silhouette, fiber, or department — such as wool coats,
                      merino knitwear, cashmere, or women.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      {['Wool Coats', 'Merino Knitwear', 'Cashmere'].map((fallbackTerm) => (
                        <button
                          key={fallbackTerm}
                          type="button"
                          onClick={() => handleSelectSuggestion(fallbackTerm)}
                          style={{
                            borderColor: palette.border,
                            color: palette.heading,
                            backgroundColor: palette.pillBg,
                          }}
                          className="rounded-full px-3.5 py-1.5 border text-[11px] hover:border-current transition-colors cursor-pointer"
                        >
                          {fallbackTerm}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleClear}
                        style={{ color: palette.muted }}
                        className="px-3 py-1.5 text-[10px] font-medium tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-100 cursor-pointer"
                      >
                        Reset search
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-5 sm:gap-5 lg:gap-6">
                    {displayedProducts.map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.slug}`}
                        onClick={handleProductClick}
                        className="group flex flex-col min-w-0 focus-visible:outline-1 focus-visible:outline-offset-4"
                      >
                        <div
                          style={{
                            backgroundColor: palette.mediaBg,
                            borderRadius: 'var(--radius-card)',
                          }}
                          className="relative w-full aspect-[3/4] max-h-[240px] lg:max-h-[256px] overflow-hidden"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        </div>

                        <div className="pt-2.5 flex items-baseline justify-between gap-2">
                          <div className="min-w-0">
                            <p
                              style={{ color: palette.heading }}
                              className="text-[12px] sm:text-[13px] font-normal leading-snug truncate group-hover:opacity-75 transition-opacity"
                            >
                              <HighlightMatch
                                text={product.name}
                                query={debouncedQuery}
                                highlightBg={palette.highlightBg}
                              />
                            </p>
                            {isSearching && (
                              <p
                                style={{ color: palette.muted }}
                                className="text-[10px] tracking-[0.06em] truncate mt-0.5"
                              >
                                <HighlightMatch
                                  text={`${product.department.toUpperCase()} · ${product.subtitle}`}
                                  query={debouncedQuery}
                                  highlightBg={palette.highlightBg}
                                />
                              </p>
                            )}
                          </div>
                          <span
                            style={{ color: palette.muted }}
                            className="text-[12px] font-normal shrink-0 tabular-nums"
                          >
                            {formatINR(product.price)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
