import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { ProductCard } from '../components/product/ProductCard';
import type { AdminProduct } from '../admin/types/admin';
import type { CollectionSlug } from '../types/store';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';
type PriceRangeKey = 'under-6000' | '6000-12000' | '12000-20000' | 'above-20000';

const PRICE_RANGES: { id: PriceRangeKey; label: string; min: number; max: number }[] = [
  { id: 'under-6000', label: 'Under ₹6,000', min: 0, max: 5999 },
  { id: '6000-12000', label: '₹6,000 – ₹12,000', min: 6000, max: 12000 },
  { id: '12000-20000', label: '₹12,000 – ₹20,000', min: 12001, max: 20000 },
  { id: 'above-20000', label: '₹20,000+', min: 20001, max: Infinity },
];

const SIZE_SORT_ORDER = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '4-5Y',
  '6-7Y',
  '8-9Y',
  '10-11Y',
  'ONE SIZE',
];

const CANONICAL_COLOR_LABELS: Record<string, string> = {
  '#111111': 'Obsidian Black',
  '#333333': 'Charcoal',
  '#B4A99A': 'Warm Taupe',
  '#EAE7E0': 'Warm Ivory',
};

function normalizeHex(hex: string): string {
  const clean = hex.trim().toUpperCase();
  return clean.startsWith('#') ? clean : `#${clean}`;
}

function parseListParam(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function isProductInStock(
  product: AdminProduct,
  selectedSizes: string[],
  selectedColorHexes: string[],
): boolean {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (variants.length === 0) return true;

  const normalizedColorSet = new Set(selectedColorHexes.map(normalizeHex));
  const matching = variants.filter((v) => {
    const sizeMatch = selectedSizes.length === 0 || selectedSizes.includes(v.size);
    const colorMatch =
      normalizedColorSet.size === 0 || normalizedColorSet.has(normalizeHex(v.color.hex));
    return sizeMatch && colorMatch;
  });

  if (matching.length > 0) {
    return matching.some((v) => v.stock > 0);
  }
  return variants.some((v) => v.stock > 0);
}

interface CategoryEditorialMeta {
  eyebrow: string;
  title: string;
  breadcrumb: string;
  description: string;
  fallbackImage: string;
}

const DEPARTMENT_META: Record<string, CategoryEditorialMeta> = {
  all: {
    eyebrow: 'WINTER 2026 ARCHIVE',
    title: 'The Winter Edit 2026',
    breadcrumb: 'ALL',
    description:
      'Considered seasonal silhouettes crafted for warmth, movement, and quiet elegance.',
    fallbackImage: '/images/hero-model.jpg',
  },
  men: {
    eyebrow: 'THE MENSWEAR EDIT',
    title: "Men's Collection",
    breadcrumb: 'MEN',
    description:
      'Elevated winter essentials engineered for clean architectural layering.',
    fallbackImage: '/images/cat-men.jpg',
  },
  women: {
    eyebrow: 'THE WOMENSWEAR EDIT',
    title: "Women's Collection",
    breadcrumb: 'WOMEN',
    description:
      'Effortless elegance across double-faced cashmere, virgin wool, and fine merino.',
    fallbackImage: '/images/cat-women.jpg',
  },
  kids: {
    eyebrow: 'THE LITTLE EDIT',
    title: 'Kids Collection',
    breadcrumb: 'KIDS',
    description:
      'Comfort meets character. Discover everyday essentials for little ones.',
    fallbackImage: '/images/cat-kids.jpg',
  },
  accessories: {
    eyebrow: 'THE FINISHING EDIT',
    title: 'Accessories Collection',
    breadcrumb: 'ACCESSORIES',
    description:
      'Finishing touches in Grade-A brushed cashmere and ribbed merino wool.',
    fallbackImage: '/images/col-accessories.jpg',
  },
};

const SEED_SHORT_CATEGORY_DESCRIPTIONS = new Set([
  'elevated winter essentials.',
  'effortless elegance, all season.',
  'comfort meets everyday style.',
  'cashmere scarves, merino beanies, and winter finishing touches.',
]);

function toEditorialTitleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const CatalogPage: React.FC = () => {
  const { category, slug } = useParams<{ category?: string; slug?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { state, publishedProducts } = useCms();

  const publishedCollections = useMemo(
    () =>
      [...state.collections]
        .filter((c) => c.published)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.collections],
  );

  const visibleCategories = useMemo(
    () =>
      [...state.categories]
        .filter((c) => c.visible)
        .sort((a, b) => a.order - b.order),
    [state.categories],
  );

  const activeDepartment = category ?? 'all';
  const queryCollection =
    (searchParams.get('collection') as CollectionSlug | null) ??
    (slug as CollectionSlug | undefined) ??
    null;
  const saleOnly = searchParams.get('sale') === 'true';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const selectedSizes = useMemo(
    () => parseListParam(searchParams.get('sizes')),
    [searchParams],
  );
  const selectedColorHexes = useMemo(
    () => parseListParam(searchParams.get('colors')).map(normalizeHex),
    [searchParams],
  );
  const selectedPriceRange = useMemo(() => {
    const raw = searchParams.get('price');
    return PRICE_RANGES.find((r) => r.id === raw)?.id ?? null;
  }, [searchParams]);

  const collectionInfo = queryCollection
    ? publishedCollections.find((c) => c.slug === queryCollection)
    : undefined;

  const matchedCategory =
    activeDepartment !== 'all'
      ? state.categories.find((c) => c.slug === activeDepartment)
      : undefined;

  const heroCampaignImage = state.homepagePublished.find((s) => s.type === 'hero_campaign')?.image;
  const winterBannerImage = state.homepagePublished.find(
    (s) => s.type === 'winter_campaign_banner',
  )?.image;

  const pageMeta = useMemo(() => {
    if (collectionInfo) {
      return {
        eyebrow: `CURATED EDIT ${collectionInfo.number || ''}`.trim(),
        title: toEditorialTitleCase(collectionInfo.name),
        breadcrumb: collectionInfo.name.toUpperCase(),
        description: collectionInfo.description || collectionInfo.subtitle,
        image:
          collectionInfo.coverImage ||
          collectionInfo.featuredImage ||
          '/images/col-outerwear.jpg',
        imageAlt: `${toEditorialTitleCase(collectionInfo.name)} editorial look`,
      };
    }

    if (saleOnly && activeDepartment === 'all') {
      return {
        eyebrow: 'SEASONAL ARCHIVE OFFER',
        title: 'Winter Sale',
        breadcrumb: 'WINTER SALE',
        description:
          'Selected seasonal silhouettes from The Winter Edit 2026 — up to 40% off.',
        image: winterBannerImage || '/images/campaign-banner.jpg',
        imageAlt: 'Winter Sale editorial highlight',
      };
    }

    if (matchedCategory) {
      const preset = DEPARTMENT_META[matchedCategory.slug];
      const normalizedDesc = (matchedCategory.description || '').trim().toLowerCase();
      const hasCustomAdminDescription =
        Boolean(normalizedDesc) && !SEED_SHORT_CATEGORY_DESCRIPTIONS.has(normalizedDesc);
      const isDefaultCategoryName =
        Boolean(preset) &&
        matchedCategory.name.trim().toLowerCase() === matchedCategory.slug.toLowerCase();

      return {
        eyebrow: preset?.eyebrow ?? `THE ${matchedCategory.name.toUpperCase()} EDIT`,
        title: isDefaultCategoryName
          ? preset.title
          : `${toEditorialTitleCase(matchedCategory.name)} Collection`,
        breadcrumb: matchedCategory.name.toUpperCase(),
        description: hasCustomAdminDescription
          ? matchedCategory.description
          : preset?.description ||
            `Explore curated ${matchedCategory.name.toLowerCase()} silhouettes from ENCRIPTED Winter 2026.`,
        image:
          matchedCategory.image ||
          matchedCategory.hoverBanner ||
          preset?.fallbackImage ||
          '/images/hero-model.jpg',
        imageAlt: `${toEditorialTitleCase(matchedCategory.name)} collection editorial preview`,
      };
    }

    const fallback = DEPARTMENT_META[activeDepartment] ?? DEPARTMENT_META.all;
    return {
      eyebrow: fallback.eyebrow,
      title: fallback.title,
      breadcrumb: fallback.breadcrumb,
      description: fallback.description,
      image:
        activeDepartment === 'all'
          ? heroCampaignImage || fallback.fallbackImage
          : fallback.fallbackImage,
      imageAlt: `${fallback.title} editorial preview`,
    };
  }, [
    collectionInfo,
    saleOnly,
    activeDepartment,
    matchedCategory,
    heroCampaignImage,
    winterBannerImage,
  ]);

  const departmentScopedProducts = useMemo(() => {
    let list = [...publishedProducts];

    if (activeDepartment !== 'all') {
      list = list.filter(
        (p) =>
          p.department === activeDepartment ||
          (matchedCategory?.featuredProductId && p.id === matchedCategory.featuredProductId),
      );
    }

    if (queryCollection) {
      list = list.filter(
        (p) =>
          p.collection === queryCollection ||
          p.collections?.includes(queryCollection) ||
          collectionInfo?.productIds.includes(p.id),
      );
    }

    return list;
  }, [publishedProducts, activeDepartment, matchedCategory, queryCollection, collectionInfo]);

  const availableSizes = useMemo(() => {
    const source = departmentScopedProducts.length > 0 ? departmentScopedProducts : publishedProducts;
    const sizeSet = new Set<string>();
    source.forEach((p) => {
      p.sizes.forEach((s) => sizeSet.add(s));
    });
    const list = Array.from(sizeSet);
    list.sort((a, b) => {
      const ia = SIZE_SORT_ORDER.indexOf(a);
      const ib = SIZE_SORT_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    return list.length > 0 ? list : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  }, [departmentScopedProducts, publishedProducts]);

  const availableColors = useMemo(() => {
    const source = departmentScopedProducts.length > 0 ? departmentScopedProducts : publishedProducts;
    const map = new Map<string, { hex: string; label: string }>();
    source.forEach((p) => {
      p.colors.forEach((c) => {
        const hex = normalizeHex(c.hex);
        if (!map.has(hex)) {
          map.set(hex, {
            hex,
            label: CANONICAL_COLOR_LABELS[hex] ?? c.name,
          });
        }
      });
    });
    return Array.from(map.values());
  }, [departmentScopedProducts, publishedProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...departmentScopedProducts];

    if (saleOnly) {
      list = list.filter((p) => Boolean(p.originalPrice && p.originalPrice > p.price));
    }

    if (selectedSizes.length > 0) {
      list = list.filter((p) => selectedSizes.some((sz) => p.sizes.includes(sz)));
    }

    if (selectedColorHexes.length > 0) {
      list = list.filter((p) =>
        p.colors.some((c) => selectedColorHexes.includes(normalizeHex(c.hex))),
      );
    }

    if (selectedPriceRange) {
      const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
      if (range) {
        list = list.filter((p) => p.price >= range.min && p.price <= range.max);
      }
    }

    if (inStockOnly) {
      list = list.filter((p) => isProductInStock(p, selectedSizes, selectedColorHexes));
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        list.sort((a, b) => {
          const da = a.originalPrice ? a.originalPrice - a.price : 0;
          const db = b.originalPrice ? b.originalPrice - b.price : 0;
          return db - da;
        });
        break;
      default:
        break;
    }

    return list;
  }, [
    departmentScopedProducts,
    saleOnly,
    selectedSizes,
    selectedColorHexes,
    selectedPriceRange,
    inStockOnly,
    sortBy,
  ]);

  const toggleSaleFilter = () => {
    const next = new URLSearchParams(searchParams);
    if (saleOnly) {
      next.delete('sale');
    } else {
      next.set('sale', 'true');
    }
    setSearchParams(next, { replace: true });
  };

  const toggleInStockFilter = () => {
    const next = new URLSearchParams(searchParams);
    if (inStockOnly) {
      next.delete('inStock');
    } else {
      next.set('inStock', 'true');
    }
    setSearchParams(next, { replace: true });
  };

  const toggleSizeFilter = (size: string) => {
    const next = new URLSearchParams(searchParams);
    const updated = selectedSizes.includes(size)
      ? selectedSizes.filter((s) => s !== size)
      : [...selectedSizes, size];
    if (updated.length > 0) {
      next.set('sizes', updated.join(','));
    } else {
      next.delete('sizes');
    }
    setSearchParams(next, { replace: true });
  };

  const toggleColorFilter = (hex: string) => {
    const normalized = normalizeHex(hex);
    const next = new URLSearchParams(searchParams);
    const updated = selectedColorHexes.includes(normalized)
      ? selectedColorHexes.filter((c) => c !== normalized)
      : [...selectedColorHexes, normalized];
    if (updated.length > 0) {
      next.set('colors', updated.map((c) => c.replace(/^#/, '')).join(','));
    } else {
      next.delete('colors');
    }
    setSearchParams(next, { replace: true });
  };

  const togglePriceFilter = (rangeId: PriceRangeKey) => {
    const next = new URLSearchParams(searchParams);
    if (selectedPriceRange === rangeId) {
      next.delete('price');
    } else {
      next.set('price', rangeId);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAttributeFilters = () => {
    if (slug) {
      navigate('/shop', { replace: true });
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.delete('sale');
    next.delete('inStock');
    next.delete('sizes');
    next.delete('colors');
    next.delete('price');
    next.delete('collection');
    setSearchParams(next, { replace: true });
  };

  const activeFilterCount =
    (saleOnly ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (queryCollection ? 1 : 0) +
    selectedSizes.length +
    selectedColorHexes.length +
    (selectedPriceRange ? 1 : 0);

  const selectedPriceLabel = PRICE_RANGES.find((r) => r.id === selectedPriceRange)?.label;

  const handleExploreGrid = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const gridEl = document.getElementById('catalog-products');
    if (gridEl) {
      e.preventDefault();
      gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
      className="min-h-screen pb-24 overflow-x-clip"
    >
      {/* 1. Compact Editorial Category Header (~165–185px desktop) */}
      <section
        aria-label={`${pageMeta.title} introduction`}
        style={{
          backgroundColor: 'var(--color-background)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
        className="w-full py-5 lg:py-6"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-8">
            {/* Left: Breadcrumb, Eyebrow, Editorial Title & Description */}
            <div className="min-w-0 flex-1">
              <nav
                aria-label="Breadcrumb"
                style={{ color: 'var(--color-text-muted)' }}
                className="flex items-center flex-wrap gap-1.5 text-[10px] tracking-[0.2em] uppercase mb-2"
              >
                <Link to="/" className="hover:opacity-100 opacity-80 transition-opacity">
                  HOME
                </Link>
                <span aria-hidden="true" className="opacity-50">
                  /
                </span>
                <Link to="/shop" className="hover:opacity-100 opacity-80 transition-opacity">
                  COLLECTIONS
                </Link>
                <span aria-hidden="true" className="opacity-50">
                  /
                </span>
                <span style={{ color: 'var(--color-primary)' }} className="font-medium truncate">
                  {pageMeta.breadcrumb}
                </span>
              </nav>

              <p
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[10px] font-medium tracking-[0.26em] uppercase"
              >
                {pageMeta.eyebrow}
              </p>

              <h1
                style={{ color: 'var(--color-primary)' }}
                className="font-editorial text-[28px] sm:text-[34px] lg:text-[38px] font-light leading-[1.08] tracking-[-0.015em] mt-1"
              >
                {pageMeta.title}
              </h1>

              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[13px] sm:text-[13.5px] leading-snug max-w-xl font-light"
                >
                  {pageMeta.description}
                </p>
                <a
                  href="#catalog-products"
                  onClick={handleExploreGrid}
                  style={{ color: 'var(--color-primary)' }}
                  className="editorial-link inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase shrink-0 hover:opacity-75 transition-opacity"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-3 h-3" strokeWidth={1.6} />
                </a>
              </div>
            </div>

            {/* Right: Compact 4:3 Editorial Fashion Image */}
            <div className="shrink-0">
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="w-full max-w-[208px] aspect-[4/3] max-h-[132px] md:w-[156px] md:h-[117px] md:max-w-none md:max-h-none lg:w-[178px] lg:h-[134px] overflow-hidden border"
              >
                <img
                  src={pageMeta.image}
                  alt={pageMeta.imageAlt}
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sticky Compact Category Navigation & Filter Bar */}
      <section
        aria-label="Category navigation and filters"
        style={{
          backgroundColor: 'var(--color-nav-bg-translucent)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
        className="sticky top-16 lg:top-[68px] z-30 backdrop-blur-[8px]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-4">
            {/* Left: Horizontally Scrollable Category Tabs */}
            <nav
              aria-label="Category tabs"
              className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar min-w-0 -mx-4 px-4 md:mx-0 md:px-0"
            >
              {[
                {
                  label: 'ALL',
                  to: '/shop',
                  active: activeDepartment === 'all' && !queryCollection,
                },
                ...visibleCategories.map((cat) => ({
                  label: cat.name.toUpperCase(),
                  to: `/shop/${cat.slug}`,
                  active: activeDepartment === cat.slug,
                })),
              ].map((tab) => (
                <Link
                  key={tab.label}
                  to={tab.to}
                  style={{
                    color: tab.active ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    borderBottomColor: tab.active ? 'var(--color-primary)' : 'transparent',
                  }}
                  className={`shrink-0 whitespace-nowrap py-1.5 text-[11px] tracking-[0.2em] uppercase border-b-[1.5px] transition-colors ${
                    tab.active ? 'font-semibold' : 'font-normal hover:opacity-100'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>

            {/* Right: Product Count, Filter Toggle & Sort Dropdown */}
            <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0">
              <span
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[10.5px] sm:text-[11px] tracking-[0.16em] uppercase whitespace-nowrap tabular-nums"
              >
                {filteredProducts.length} {filteredProducts.length === 1 ? 'PIECE' : 'PIECES'}
              </span>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  aria-controls="catalog-filter-drawer"
                  style={{
                    backgroundColor:
                      filtersOpen || activeFilterCount > 0
                        ? 'var(--color-primary)'
                        : 'var(--color-surface)',
                    color:
                      filtersOpen || activeFilterCount > 0
                        ? 'var(--color-btn-text)'
                        : 'var(--color-heading)',
                    borderColor:
                      filtersOpen || activeFilterCount > 0
                        ? 'var(--color-primary)'
                        : 'var(--color-border)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border text-[10.5px] font-medium tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
                </button>

                <div
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  className="relative inline-flex items-center border"
                >
                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-heading)',
                    }}
                    className="appearance-none pl-3 pr-7 py-1.5 text-[10.5px] font-medium tracking-[0.14em] uppercase focus:outline-none cursor-pointer"
                  >
                    <option value="featured" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-heading)' }}>Sort: Featured</option>
                    <option value="price-asc" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-heading)' }}>Price: Low to High</option>
                    <option value="price-desc" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-heading)' }}>Price: High to Low</option>
                    <option value="discount" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-heading)' }}>Winter Offers</option>
                  </select>
                  <ChevronDown
                    style={{ color: 'var(--color-text-muted)' }}
                    className="pointer-events-none absolute right-2 w-3.5 h-3.5"
                    strokeWidth={1.6}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Editorial Filter Drawer (Size, Colour, Price, Stock, Collections & Sale) */}
        <AnimatePresence initial={false}>
          {filtersOpen && (
            <motion.div
              id="catalog-filter-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderTopColor: 'var(--color-border)',
              }}
              className="overflow-hidden border-t"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
                  {/* 1. Size Filter */}
                  <div>
                    <p
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] font-medium tracking-[0.22em] uppercase mb-2.5"
                    >
                      SIZE
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {availableSizes.map((size) => {
                        const isSelected = selectedSizes.includes(size);
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleSizeFilter(size)}
                            aria-pressed={isSelected}
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--color-btn-bg)'
                                : 'var(--color-background)',
                              color: isSelected
                                ? 'var(--color-btn-text)'
                                : 'var(--color-heading)',
                              borderColor: isSelected
                                ? 'var(--color-btn-bg)'
                                : 'var(--color-border)',
                              borderRadius: 'var(--radius-button)',
                            }}
                            className="min-w-[40px] h-8 px-2.5 text-[10.5px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer"
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Colour Swatch Filter */}
                  <div>
                    <p
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] font-medium tracking-[0.22em] uppercase mb-2.5"
                    >
                      COLOUR
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color) => {
                        const isSelected = selectedColorHexes.includes(color.hex);
                        return (
                          <button
                            key={color.hex}
                            type="button"
                            onClick={() => toggleColorFilter(color.hex)}
                            aria-pressed={isSelected}
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--color-surface-alt)'
                                : 'var(--color-background)',
                              color: 'var(--color-heading)',
                              borderColor: isSelected
                                ? 'var(--color-primary)'
                                : 'var(--color-border)',
                              borderRadius: 'var(--radius-button)',
                            }}
                            className="inline-flex items-center gap-2 h-8 px-2.5 border text-[10.5px] tracking-[0.06em] transition-colors cursor-pointer"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/20"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span className={isSelected ? 'font-medium' : 'font-normal'}>
                              {color.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Price Range Filter */}
                  <div>
                    <p
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] font-medium tracking-[0.22em] uppercase mb-2.5"
                    >
                      PRICE RANGE
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PRICE_RANGES.map((range) => {
                        const isSelected = selectedPriceRange === range.id;
                        return (
                          <button
                            key={range.id}
                            type="button"
                            onClick={() => togglePriceFilter(range.id)}
                            aria-pressed={isSelected}
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--color-btn-bg)'
                                : 'var(--color-background)',
                              color: isSelected
                                ? 'var(--color-btn-text)'
                                : 'var(--color-heading)',
                              borderColor: isSelected
                                ? 'var(--color-btn-bg)'
                                : 'var(--color-border)',
                              borderRadius: 'var(--radius-button)',
                            }}
                            className="h-8 px-2.5 text-[10.5px] tracking-[0.04em] border transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {range.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Availability & Special Edits */}
                  <div>
                    <p
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] font-medium tracking-[0.22em] uppercase mb-2.5"
                    >
                      AVAILABILITY &amp; OFFERS
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={toggleInStockFilter}
                        aria-pressed={inStockOnly}
                        style={{
                          backgroundColor: inStockOnly
                            ? 'var(--color-btn-bg)'
                            : 'var(--color-background)',
                          color: inStockOnly
                            ? 'var(--color-btn-text)'
                            : 'var(--color-heading)',
                          borderColor: inStockOnly
                            ? 'var(--color-btn-bg)'
                            : 'var(--color-border)',
                          borderRadius: 'var(--radius-button)',
                        }}
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-[10px] font-medium tracking-[0.16em] uppercase border transition-colors cursor-pointer"
                      >
                        {inStockOnly && <Check className="w-3 h-3" strokeWidth={2} />}
                        <span>In Stock Only</span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleSaleFilter}
                        aria-pressed={saleOnly}
                        style={{
                          backgroundColor: saleOnly
                            ? 'var(--color-btn-bg)'
                            : 'var(--color-background)',
                          color: saleOnly
                            ? 'var(--color-btn-text)'
                            : 'var(--color-heading)',
                          borderColor: saleOnly
                            ? 'var(--color-btn-bg)'
                            : 'var(--color-border)',
                          borderRadius: 'var(--radius-button)',
                        }}
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-[10px] font-medium tracking-[0.16em] uppercase border transition-colors cursor-pointer"
                      >
                        {saleOnly && <Check className="w-3 h-3" strokeWidth={2} />}
                        <span>Winter Sale</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Collections Row + Clear Action */}
                <div
                  style={{ borderTopColor: 'var(--color-border)' }}
                  className="pt-3.5 border-t flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center flex-wrap gap-2">
                    <span
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[10px] tracking-[0.22em] uppercase mr-1"
                    >
                      COLLECTIONS:
                    </span>
                    {publishedCollections.map((col) => {
                      const isSelected = queryCollection === col.slug;
                      return (
                        <Link
                          key={col.slug}
                          to={isSelected ? '/shop' : `/collection/${col.slug}`}
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--color-btn-bg)'
                              : 'var(--color-background)',
                            color: isSelected ? 'var(--color-btn-text)' : 'var(--color-text)',
                            borderColor: isSelected
                              ? 'var(--color-btn-bg)'
                              : 'var(--color-border)',
                            borderRadius: 'var(--radius-button)',
                          }}
                          className="px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase border transition-colors"
                        >
                          {col.name}
                        </Link>
                      );
                    })}
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAttributeFilters}
                      style={{ color: 'var(--color-primary)' }}
                      className="inline-flex items-center gap-1 text-[10px] font-medium tracking-[0.18em] uppercase hover:opacity-70 transition-opacity cursor-pointer"
                    >
                      <X className="w-3 h-3" strokeWidth={1.7} />
                      <span>Clear Filters ({activeFilterCount})</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Active Filter Chips (shown when filters are active and drawer is closed) */}
      {!filtersOpen && activeFilterCount > 0 && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-4">
          <div className="flex items-center flex-wrap gap-2">
            {selectedSizes.map((size) => (
              <button
                key={`chip-size-${size}`}
                type="button"
                onClick={() => toggleSizeFilter(size)}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-primary)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] tracking-[0.16em] uppercase hover:opacity-80 cursor-pointer"
              >
                <span>Size: {size}</span>
                <X className="w-3 h-3" strokeWidth={1.7} />
              </button>
            ))}

            {selectedColorHexes.map((hex) => {
              const colorMeta = availableColors.find((c) => c.hex === hex);
              return (
                <button
                  key={`chip-color-${hex}`}
                  type="button"
                  onClick={() => toggleColorFilter(hex)}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-primary)',
                    borderColor: 'var(--color-border)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] tracking-[0.14em] uppercase hover:opacity-80 cursor-pointer"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: hex }}
                  />
                  <span>{colorMeta?.label ?? hex}</span>
                  <X className="w-3 h-3" strokeWidth={1.7} />
                </button>
              );
            })}

            {selectedPriceLabel && (
              <button
                type="button"
                onClick={() => selectedPriceRange && togglePriceFilter(selectedPriceRange)}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-primary)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] tracking-[0.14em] uppercase hover:opacity-80 cursor-pointer"
              >
                <span>{selectedPriceLabel}</span>
                <X className="w-3 h-3" strokeWidth={1.7} />
              </button>
            )}

            {inStockOnly && (
              <button
                type="button"
                onClick={toggleInStockFilter}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-primary)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] tracking-[0.16em] uppercase hover:opacity-80 cursor-pointer"
              >
                <span>In Stock Only</span>
                <X className="w-3 h-3" strokeWidth={1.7} />
              </button>
            )}

            {saleOnly && (
              <button
                type="button"
                onClick={toggleSaleFilter}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-primary)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] tracking-[0.16em] uppercase hover:opacity-80 cursor-pointer"
              >
                <span>Winter Sale</span>
                <X className="w-3 h-3" strokeWidth={1.7} />
              </button>
            )}

            {collectionInfo && (
              <Link
                to="/shop"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-primary)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] tracking-[0.16em] uppercase hover:opacity-80"
              >
                <span>{collectionInfo.name}</span>
                <X className="w-3 h-3" strokeWidth={1.7} />
              </Link>
            )}

            <button
              type="button"
              onClick={clearAttributeFilters}
              style={{ color: 'var(--color-text-muted)' }}
              className="px-2 py-1 text-[10px] tracking-[0.16em] uppercase underline underline-offset-4 hover:opacity-100 opacity-80 cursor-pointer"
            >
              Reset All
            </button>
          </div>
        </div>
      )}

      {/* Product Grid */}
      <section
        id="catalog-products"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-7 lg:pt-8 scroll-mt-32"
      >
        {filteredProducts.length === 0 ? (
          <div className="sf-surface py-24 text-center">
            <p style={{ color: 'var(--color-heading)' }} className="font-editorial text-3xl">
              No pieces found in this edit.
            </p>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-2">
              Try adjusting your size, colour, or price selections, or browse the complete Winter 2026 edit.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAttributeFilters}
                  className="sf-btn-primary px-7 py-3.5 text-[11px] tracking-[0.22em] uppercase cursor-pointer"
                >
                  CLEAR FILTERS
                </button>
              )}
              <Link
                to="/shop"
                className={`${activeFilterCount > 0 ? 'sf-btn-outline' : 'sf-btn-primary'} inline-block px-7 py-3.5 text-[11px] tracking-[0.22em] uppercase`}
              >
                VIEW ALL WINTER 2026
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12">
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
