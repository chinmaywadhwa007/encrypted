import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Feather,
  Heart,
  Layers,
  PhoneCall,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Users,
  ZoomIn,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import type { AdminProduct } from '../admin/types/admin';
import { formatINR, getDiscountPercent } from '../utils/format';
import { getProductBadgeStyle } from '../utils/badgeStyle';
import { useStore } from '../context/StoreContext';
import { useCms } from '../context/CmsContext';
import { ImageLightbox, SizeGuideModal } from '../components/product/ProductModals';

type DetailTab = 'details' | 'materials' | 'size-fit' | 'shipping';

const DETAIL_ICONS = [Shirt, Feather, Layers, Sparkles, Users];

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, publishedProducts } = useCms();
  const catalog = publishedProducts.length > 0 ? publishedProducts : PRODUCTS;
  const product = (slug ? catalog.find((p) => p.slug === slug) : undefined) ?? catalog[0];

  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct, openCallModal } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[Math.min(2, product.sizes.length - 1)] ?? product.sizes[0],
  );
  const [activeTab, setActiveTab] = useState<DetailTab>('details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedColorIdx(0);
    setSelectedSize(
      product.sizes[Math.min(2, product.sizes.length - 1)] ?? product.sizes[0],
    );
    setActiveTab('details');
    setAddedFeedback(false);
  }, [product]);

  const gallery = product.gallery;
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const variantsList =
    'variants' in product && Array.isArray((product as AdminProduct).variants)
      ? (product as AdminProduct).variants
      : [];
  const matchedVariant = activeColor
    ? variantsList.find(
      (v) =>
        v.size === selectedSize &&
        v.color.name.toLowerCase() === activeColor.name.toLowerCase(),
    )
    : undefined;
  const displayedPrice = matchedVariant?.priceOverride ?? product.price;
  const discountPercent = getDiscountPercent(displayedPrice, product.originalPrice);
  const wishlisted = isWishlisted(product.id);

  const handleAddToBag = (e: React.MouseEvent<HTMLButtonElement>) => {
    const pricedProduct =
      displayedPrice !== product.price ? { ...product, price: displayedPrice } : product;
    addToCart(pricedProduct, selectedSize, activeColor, false, e.currentTarget);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const relatedProducts = catalog.filter((p) => p.id !== product.id).slice(0, 4);

  const cycleNextThumbnail = () => {
    setActiveImageIdx((prev) => (prev + 1) % gallery.length);
  };

  const tabEditorialImage =
    activeTab === 'details'
      ? gallery[1] ?? product.image
      : activeTab === 'materials'
        ? gallery[2] ?? gallery[1] ?? product.image
        : activeTab === 'size-fit'
          ? gallery[3] ?? gallery[0]
          : gallery[0];

  return (
    <main
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
      className="pb-24"
    >
      {/* Top Back Navigation & Breadcrumb Bar */}
      <div
        style={{
          backgroundColor: 'var(--color-surface-alt)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              style={{ color: 'var(--color-heading)' }}
              className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase hover:opacity-60 transition-opacity shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
              <span className="hidden sm:inline">Back</span>
            </button>
            <span style={{ color: 'var(--color-border)' }} aria-hidden="true">
              |
            </span>
            <nav
              aria-label="Breadcrumb"
              style={{ color: 'var(--color-text-muted)' }}
              className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase truncate"
            >
              <Link to="/" className="hover:opacity-100">
                Home
              </Link>
              <span>/</span>
              <Link to={`/shop/${product.department}`} className="hover:opacity-100">
                {product.department}
              </Link>
              <span>/</span>
              <span style={{ color: 'var(--color-heading)' }} className="truncate">
                {product.name}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            style={{ color: 'var(--color-heading)' }}
            className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase opacity-80 hover:opacity-100 cursor-pointer shrink-0"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Pop-Up View</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Main 2-Column Product Gallery & Purchase Column */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Vertical Thumbnail Rail + Large Main Image */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col items-center gap-3 sm:w-[88px] shrink-0">
              {gallery.slice(0, 4).map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  aria-label={`Show product view ${i + 1}`}
                  style={{
                    backgroundColor: 'var(--color-surface-alt)',
                    borderColor: activeImageIdx === i ? 'var(--color-primary)' : 'var(--color-border)',
                    outline: activeImageIdx === i ? '1px solid var(--color-primary)' : 'none',
                  }}
                  className={`w-20 sm:w-full aspect-[3/4] overflow-hidden border transition-all cursor-pointer ${activeImageIdx === i
                    ? 'opacity-100'
                    : 'opacity-65 hover:opacity-100'
                    }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}

              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={cycleNextThumbnail}
                  aria-label="Cycle to next thumbnail"
                  style={{
                    borderColor: 'var(--color-border)',
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-heading)',
                  }}
                  className="hidden sm:flex mt-1 w-10 h-10 rounded-full border hover:opacity-80 items-center justify-center transition-opacity cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>

            {/* Large Primary Stage */}
            <div
              style={{ backgroundColor: 'var(--color-surface-alt)' }}
              className="relative flex-1 aspect-[3/4] overflow-hidden"
            >
              <img
                src={gallery[activeImageIdx] ?? product.image}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen image zoom"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-heading)',
                  borderColor: 'var(--color-border)',
                }}
                className="absolute bottom-5 right-5 w-11 h-11 rounded-full border shadow-md flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Right: Editorial Details & Purchase Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            {product.badge && (
              <span
                style={getProductBadgeStyle(product.badge)}
                className="inline-block border px-3 py-1 text-[10px] font-medium tracking-[0.16em] uppercase"
              >
                {product.badge}
              </span>
            )}

            <h1
              style={{ color: 'var(--color-heading)' }}
              className="font-editorial mt-3.5 text-3xl sm:text-[42px] font-light tracking-[-0.02em] leading-[1.05]"
            >
              {product.name}
            </h1>

            {/* Rating & Review Count */}
            <div className="mt-3 flex items-center gap-2.5">
              <div
                style={{ color: 'var(--color-heading)' }}
                className="flex items-center gap-0.5"
                aria-label={`Rated ${product.rating} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4"
                    fill="currentColor"
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span style={{ color: 'var(--color-text-muted)' }} className="text-[13px]">
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Pricing Row (INR) */}
            <div className="mt-5 flex items-center flex-wrap gap-3">
              <span
                style={{ color: 'var(--color-heading)' }}
                className="text-3xl font-bold tracking-tight"
              >
                {formatINR(displayedPrice)}
              </span>
              {product.originalPrice && (
                <span
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-base opacity-65 line-through"
                >
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {discountPercent && (
                <span
                  style={getProductBadgeStyle('SALE')}
                  className="px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase border"
                >
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            <p style={{ color: 'var(--color-text-muted)' }} className="mt-4 text-[14px] leading-relaxed max-w-md">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="mt-7">
              <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mb-3">
                Color:{' '}
                <span style={{ color: 'var(--color-heading)' }} className="font-medium">
                  {activeColor.name}
                </span>
              </p>
              <div className="flex items-center gap-3.5">
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select color ${color.name}`}
                    className={`w-8 h-8 rounded-full transition-all cursor-pointer ${idx === selectedColorIdx ? 'scale-105' : 'opacity-85 hover:opacity-100'
                      }`}
                    style={{
                      backgroundColor: color.hex,
                      outline: idx === selectedColorIdx ? '2px solid var(--color-primary)' : 'none',
                      outlineOffset: '2px',
                      border: '1px solid rgba(128,128,128,0.35)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Size Selector + Size Guide Pop-Up */}
            <div className="mt-7">
              <div className="flex items-center justify-between mb-3">
                <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px]">
                  Size:{' '}
                  <span style={{ color: 'var(--color-heading)' }} className="font-semibold">
                    {selectedSize}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  style={{ color: 'var(--color-heading)' }}
                  className="inline-flex items-center gap-1.5 text-[12px] opacity-80 hover:opacity-100 underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      style={{
                        backgroundColor: active ? 'var(--color-btn-bg)' : 'var(--color-surface)',
                        color: active ? 'var(--color-btn-text)' : 'var(--color-heading)',
                        borderColor: active ? 'var(--color-btn-bg)' : 'var(--color-border)',
                        borderRadius: 'var(--radius-button)',
                      }}
                      className="h-11 text-[12px] font-medium border transition-colors cursor-pointer"
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add to Cart + Wishlist Heart with Professional Fly-to-Bag Motion */}
            <div className="mt-7 flex items-stretch gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToBag}
                className="sf-btn-primary relative flex-1 overflow-hidden py-4 px-6 text-[13px] font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {addedFeedback ? (
                    <motion.span
                      key="added"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-flex items-center gap-2.5"
                    >
                      <Check className="w-4 h-4" strokeWidth={2} />
                      <span>Added to Bag</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="default"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-flex items-center gap-2.5"
                    >
                      <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
                      <span>Add to Cart</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={(e) => toggleWishlist(product.id, e.currentTarget)}
                aria-label="Save to wishlist"
                className="sf-btn-outline w-14 flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className="w-5 h-5 transition-transform duration-200"
                  strokeWidth={1.5}
                  fill={wishlisted ? 'currentColor' : 'none'}
                />
              </motion.button>
            </div>

            {/* 3-Column Service Trust Strip */}
            <div
              style={{ borderTopColor: 'var(--color-border)' }}
              className="mt-6 pt-6 border-t grid grid-cols-3 gap-4"
            >
              <div className="flex items-start gap-2.5">
                <Truck style={{ color: 'var(--color-heading)' }} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p style={{ color: 'var(--color-heading)' }} className="text-[11px] font-semibold leading-tight">
                    Free Shipping
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[10px] mt-0.5">
                    On orders over {formatINR(state.settings.freeShippingThreshold)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw style={{ color: 'var(--color-heading)' }} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p style={{ color: 'var(--color-heading)' }} className="text-[11px] font-semibold leading-tight">
                    Easy Returns
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[10px] mt-0.5">
                    14-day return policy
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck style={{ color: 'var(--color-heading)' }} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p style={{ color: 'var(--color-heading)' }} className="text-[11px] font-semibold leading-tight">
                    Secure Payment
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[10px] mt-0.5">
                    100% secure checkout
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={openCallModal}
                style={{ color: 'var(--color-heading)', borderColor: 'var(--color-border)' }}
                className="w-full py-2.5 px-4 border text-[10px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 hover:opacity-75 transition-opacity cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Sizing Question? Call Studio Concierge</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Tabbed Specification & Macro Editorial Image Split */}
      <section
        style={{ borderTopColor: 'var(--color-border)' }}
        className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 mt-16 lg:mt-24 pt-10 border-t"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Horizontal Tab Navigation + Content */}
          <div className="lg:col-span-6">
            <div
              role="tablist"
              aria-label="Product specifications"
              style={{ borderBottomColor: 'var(--color-border)' }}
              className="flex items-center flex-wrap gap-6 sm:gap-8 border-b"
            >
              {[
                { id: 'details' as const, label: 'Details' },
                { id: 'materials' as const, label: 'Materials' },
                { id: 'size-fit' as const, label: 'Size & Fit' },
                { id: 'shipping' as const, label: 'Shipping & Returns' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      color: isActive ? 'var(--color-heading)' : 'var(--color-text-muted)',
                    }}
                    className={`pb-3.5 text-[13px] transition-colors relative cursor-pointer ${isActive ? 'font-semibold' : 'font-normal hover:opacity-100'
                      }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span
                        style={{ backgroundColor: 'var(--color-primary)' }}
                        className="absolute inset-x-0 bottom-0 h-[2px]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="pt-7">
              {activeTab === 'details' && (
                <div>
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[14px] leading-relaxed max-w-lg"
                  >
                    {product.description}
                  </p>
                  <ul className="mt-6 space-y-3.5">
                    {product.details.map((detail, idx) => {
                      const IconComp = DETAIL_ICONS[idx % DETAIL_ICONS.length];
                      return (
                        <li
                          key={detail}
                          style={{ color: 'var(--color-heading)' }}
                          className="flex items-center gap-3 text-[13px]"
                        >
                          <IconComp
                            style={{ color: 'var(--color-accent)' }}
                            className="w-4 h-4 shrink-0"
                            strokeWidth={1.5}
                          />
                          <span>{detail}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {activeTab === 'materials' && (
                <div
                  style={{ color: 'var(--color-text-muted)' }}
                  className="space-y-4 text-[14px] leading-relaxed max-w-lg"
                >
                  <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                    {product.composition}
                  </p>
                  <p>{product.care}</p>
                  <p className="text-[13px]">
                    Every ENCRIPTED Winter 2026 textile is milled to archival density
                    for wind resistance, natural breathability, and long-term structural
                    recovery across seasons.
                  </p>
                </div>
              )}

              {activeTab === 'size-fit' && (
                <div
                  style={{ color: 'var(--color-text-muted)' }}
                  className="space-y-4 text-[14px] leading-relaxed max-w-lg"
                >
                  <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                    {product.fitNote}
                  </p>
                  <p className="text-[13px]">
                    Designed with architectural shoulder volume to layer effortlessly
                    over fine merino turtlenecks and heavyweight hoodies.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="sf-btn-outline inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Open Full Size Guide</span>
                  </button>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div
                  style={{ color: 'var(--color-text-muted)' }}
                  className="space-y-4 text-[14px] leading-relaxed max-w-lg"
                >
                  <p>
                    <strong style={{ color: 'var(--color-heading)' }}>Express Air Dispatch:</strong>{' '}
                    Complimentary across India on orders above{' '}
                    {formatINR(state.settings.freeShippingThreshold)} (
                    {formatINR(state.settings.flatShippingFee)} flat fee below threshold).{' '}
                    {state.settings.deliveryTimelineText}
                  </p>
                  <p>
                    <strong style={{ color: 'var(--color-heading)' }}>
                      Studio Exchanges &amp; Returns:
                    </strong>{' '}
                    Complimentary doorstep pickup within 14 days of delivery for size
                    exchanges or full refunds.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Editorial Close-Up / Fabric Showcase Image */}
          <div className="lg:col-span-6">
            <div
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                borderColor: 'var(--color-border)',
              }}
              className="relative aspect-[16/10] w-full overflow-hidden border"
            >
              <img
                src={tabEditorialImage}
                alt={`${product.name} editorial detail`}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(48,41,35,0.72) 0%, rgba(48,41,35,0.12) 50%, rgba(48,41,35,0) 100%)',
                }}
              />
              <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-[#F5F0E8]">
                <div>
                  <p className="text-[9px] tracking-[0.26em] uppercase text-[#D8CABC]">
                    ENCRIPTED ARCHIVE EDITION
                  </p>
                  <p className="text-[13px] font-medium tracking-[0.14em] uppercase mt-1">
                    {product.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Inspect detail view"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-heading)',
                  }}
                  className="w-9 h-9 hover:opacity-90 flex items-center justify-center transition-opacity cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: You May Also Like (4-Column Editorial Strip) */}
      <section
        style={{ borderTopColor: 'var(--color-border)' }}
        className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 mt-20 lg:mt-24 pt-12 border-t"
      >
        <div className="flex items-center justify-between gap-4 mb-8">
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="font-editorial text-2xl sm:text-3xl font-light"
          >
            You May Also Like
          </h2>
          <Link
            to="/shop"
            style={{ color: 'var(--color-heading)' }}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium hover:opacity-65 transition-opacity"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {relatedProducts.map((item) => {
            const itemWishlisted = isWishlisted(item.id);
            return (
              <article key={item.id} className="sf-product-card group flex flex-col">
                <div
                  style={{
                    backgroundColor: 'var(--color-surface-alt)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="sf-product-media relative aspect-[3/4] w-full overflow-hidden border"
                >
                  <Link to={`/product/${item.slug}`} className="block w-full h-full">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>

                  {/* Quick Pop-Up Trigger on Hover */}
                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(item)}
                    aria-label={`Quick view ${item.name}`}
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-heading)',
                      borderColor: 'var(--color-border)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="absolute bottom-3 right-3 w-9 h-9 border flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="pt-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/product/${item.slug}`}
                      style={{ color: 'var(--color-heading)' }}
                      className="block text-[13px] font-medium truncate hover:opacity-65 transition-opacity"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span style={{ color: 'var(--color-heading)' }} className="text-[13px] font-semibold">
                        {formatINR(item.price)}
                      </span>
                      {item.originalPrice && (
                        <span
                          style={{ color: 'var(--color-text-muted)' }}
                          className="text-[11px] opacity-65 line-through"
                        >
                          {formatINR(item.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => toggleWishlist(item.id, e.currentTarget)}
                    aria-label={
                      itemWishlisted
                        ? `Remove ${item.name} from wishlist`
                        : `Save ${item.name} to wishlist`
                    }
                    style={{ color: 'var(--color-heading)' }}
                    className="p-1.5 hover:opacity-65 transition-opacity shrink-0 cursor-pointer"
                  >
                    <Heart
                      className="w-4 h-4"
                      strokeWidth={1.6}
                      fill={itemWishlisted ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Modals: Size Guide Pop-Up & Full-Screen Zoom Lightbox */}
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        fitNote={product.fitNote}
      />
      <ImageLightbox
        images={gallery}
        activeIndex={activeImageIdx}
        productName={product.name}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setActiveImageIdx}
      />
    </main>
  );
};
