import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Heart,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getDiscountPercent } from '../../utils/format';
import { getProductBadgeStyle } from '../../utils/badgeStyle';
import { ImageLightbox, SizeGuideModal } from './ProductModals';
import { EscCloseButton } from './EscCloseButton';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (quickViewProduct) {
      setActiveImageIdx(0);
      setSelectedColorIdx(0);
      setSelectedSize(
        quickViewProduct.sizes[Math.min(2, quickViewProduct.sizes.length - 1)] ??
          quickViewProduct.sizes[0],
      );
      setSizeGuideOpen(false);
      setLightboxOpen(false);
    }
  }, [quickViewProduct]);

  const gallery = quickViewProduct?.gallery ?? [];
  const activeColor =
    quickViewProduct?.colors[selectedColorIdx] ?? quickViewProduct?.colors[0];
  const discountPercent = quickViewProduct
    ? getDiscountPercent(quickViewProduct.price, quickViewProduct.originalPrice)
    : null;

  const cycleNextThumbnail = () => {
    if (gallery.length <= 1) return;
    setActiveImageIdx((prev) => (prev + 1) % gallery.length);
  };

  return (
    <>
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="absolute inset-0 bg-[#111111]/65 backdrop-blur-[3px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={`${quickViewProduct.name} quick view`}
              style={{
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text)',
                borderColor: 'var(--color-border)',
                borderRadius: 'var(--radius-card)',
              }}
              className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto border shadow-[0_32px_80px_rgba(0,0,0,0.35)]"
            >
              {/* Top Utility Bar */}
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderBottomColor: 'var(--color-border)',
                }}
                className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-8 h-13 backdrop-blur-xs border-b"
              >
                <span
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-medium tracking-[0.26em] uppercase"
                >
                  ENCRIPTED — QUICK VIEW
                </span>
                <div className="flex items-center gap-4">
                  <Link
                    to={`/product/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    style={{ color: 'var(--color-heading)' }}
                    className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase hover:opacity-65 transition-opacity"
                  >
                    <span>OPEN VIEW PAGE</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </Link>
                  <EscCloseButton
                    onClose={() => setQuickViewProduct(null)}
                    enabled={!sizeGuideOpen && !lightboxOpen}
                    variant="light"
                    label="Close quick view"
                  />
                </div>
              </div>

              {/* Main 2-Column Content */}
              <div className="p-6 sm:p-8 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                {/* Left: Vertical Thumbnail Rail + Main Image Stage */}
                <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3.5">
                  <div className="flex sm:flex-col items-center gap-2.5 sm:w-[76px] shrink-0">
                    {gallery.slice(0, 4).map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActiveImageIdx(i)}
                        style={{
                          backgroundColor: 'var(--color-surface-alt)',
                          borderColor: activeImageIdx === i ? 'var(--color-primary)' : 'var(--color-border)',
                          outline: activeImageIdx === i ? '1px solid var(--color-primary)' : 'none',
                        }}
                        className={`w-16 sm:w-full aspect-[3/4] overflow-hidden border transition-all cursor-pointer ${
                          activeImageIdx === i
                            ? 'opacity-100'
                            : 'opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${quickViewProduct.name} view ${i + 1}`}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    ))}

                    {gallery.length > 1 && (
                      <button
                        type="button"
                        onClick={cycleNextThumbnail}
                        aria-label="Next product photo"
                        style={{
                          borderColor: 'var(--color-border)',
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-heading)',
                        }}
                        className="hidden sm:flex mt-1 w-9 h-9 rounded-full border hover:opacity-80 items-center justify-center transition-opacity cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </button>
                    )}
                  </div>

                  {/* Primary Main Photo */}
                  <div
                    style={{ backgroundColor: 'var(--color-surface-alt)' }}
                    className="relative flex-1 aspect-[3/4] overflow-hidden"
                  >
                    <img
                      src={gallery[activeImageIdx] ?? quickViewProduct.image}
                      alt={quickViewProduct.name}
                      className="w-full h-full object-cover object-top transition-opacity duration-300"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Zoom product photo"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-heading)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="absolute bottom-4 right-4 w-10 h-10 rounded-full border shadow-md flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </div>
                </div>

                {/* Right: Purchase & Spec Box */}
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    {quickViewProduct.badge && (
                      <span
                        style={getProductBadgeStyle(quickViewProduct.badge)}
                        className="inline-block border px-3 py-1 text-[10px] font-medium tracking-[0.16em] uppercase"
                      >
                        {quickViewProduct.badge}
                      </span>
                    )}

                    <h2
                      style={{ color: 'var(--color-heading)' }}
                      className="font-editorial mt-3 text-2xl sm:text-[32px] font-light leading-tight"
                    >
                      {quickViewProduct.name}
                    </h2>

                    {/* Rating Row */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <div
                        style={{ color: 'var(--color-heading)' }}
                        className="flex items-center gap-0.5"
                        aria-label={`${quickViewProduct.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5"
                            fill="currentColor"
                            strokeWidth={1.5}
                          />
                        ))}
                      </div>
                      <span style={{ color: 'var(--color-text-muted)' }} className="text-[12px]">
                        {quickViewProduct.rating.toFixed(1)} ({quickViewProduct.reviewCount} reviews)
                      </span>
                    </div>

                    {/* Price + Discount Pill */}
                    <div className="mt-4 flex items-center flex-wrap gap-2.5">
                      <span
                        style={{ color: 'var(--color-heading)' }}
                        className="text-2xl font-bold tracking-tight"
                      >
                        {formatINR(quickViewProduct.price)}
                      </span>
                      {quickViewProduct.originalPrice && (
                        <span
                          style={{ color: 'var(--color-text-muted)' }}
                          className="text-sm opacity-65 line-through"
                        >
                          {formatINR(quickViewProduct.originalPrice)}
                        </span>
                      )}
                      {discountPercent && (
                        <span
                          style={getProductBadgeStyle('SALE')}
                          className="px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase border"
                        >
                          {discountPercent}% OFF
                        </span>
                      )}
                    </div>

                    <p style={{ color: 'var(--color-text-muted)' }} className="mt-3.5 text-[13px] leading-relaxed">
                      {quickViewProduct.description}
                    </p>

                    {/* Color Swatches */}
                    <div className="mt-6">
                      <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mb-2.5">
                        Color:{' '}
                        <span style={{ color: 'var(--color-heading)' }} className="font-medium">
                          {activeColor?.name}
                        </span>
                      </p>
                      <div className="flex items-center gap-3">
                        {quickViewProduct.colors.map((color, idx) => (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => setSelectedColorIdx(idx)}
                            aria-label={`Color ${color.name}`}
                            className={`w-7 h-7 rounded-full transition-all cursor-pointer ${
                              selectedColorIdx === idx
                                ? 'scale-105'
                                : 'opacity-85 hover:opacity-100'
                            }`}
                            style={{
                              backgroundColor: color.hex,
                              outline: selectedColorIdx === idx ? '2px solid var(--color-primary)' : 'none',
                              outlineOffset: '2px',
                              border: '1px solid rgba(128,128,128,0.35)',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Size Picker + Size Guide */}
                    <div className="mt-6">
                      <div className="flex items-center justify-between mb-2.5">
                        <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px]">
                          Size:{' '}
                          <span style={{ color: 'var(--color-heading)' }} className="font-semibold">
                            {selectedSize}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setSizeGuideOpen(true)}
                          style={{ color: 'var(--color-heading)' }}
                          className="inline-flex items-center gap-1.5 text-[11px] opacity-80 hover:opacity-100 underline underline-offset-4 cursor-pointer"
                        >
                          <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Size Guide</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-5 gap-2">
                        {quickViewProduct.sizes.map((size) => {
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
                              className="h-10 text-[12px] font-medium border transition-colors cursor-pointer"
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Add to Cart + Wishlist */}
                    <div className="mt-6 flex items-stretch gap-2.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={(e) => {
                          addToCart(
                            quickViewProduct,
                            selectedSize,
                            activeColor,
                            false,
                            e.currentTarget,
                          );
                          setQuickViewProduct(null);
                        }}
                        className="sf-btn-primary flex-1 py-3.5 px-5 text-[12px] font-medium tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
                        <span>Add to Bag</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => toggleWishlist(quickViewProduct.id, e.currentTarget)}
                        aria-label="Toggle wishlist"
                        className="sf-btn-outline w-12 flex items-center justify-center cursor-pointer"
                      >
                        <Heart
                          className="w-4 h-4"
                          strokeWidth={1.6}
                          fill={isWishlisted(quickViewProduct.id) ? 'currentColor' : 'none'}
                        />
                      </motion.button>
                    </div>

                    {/* 3-Column Trust Row */}
                    <div
                      style={{ borderTopColor: 'var(--color-border)' }}
                      className="mt-5 pt-5 border-t grid grid-cols-3 gap-2"
                    >
                      <div className="flex items-start gap-2">
                        <Truck style={{ color: 'var(--color-heading)' }} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div>
                          <p style={{ color: 'var(--color-heading)' }} className="text-[10px] font-semibold leading-tight">
                            Free Shipping
                          </p>
                          <p style={{ color: 'var(--color-text-muted)' }} className="text-[9px] mt-0.5">
                            Orders over ₹9,999
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <RotateCcw style={{ color: 'var(--color-heading)' }} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div>
                          <p style={{ color: 'var(--color-heading)' }} className="text-[10px] font-semibold leading-tight">
                            Easy Returns
                          </p>
                          <p style={{ color: 'var(--color-text-muted)' }} className="text-[9px] mt-0.5">
                            14-day policy
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <ShieldCheck style={{ color: 'var(--color-heading)' }} className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div>
                          <p style={{ color: 'var(--color-heading)' }} className="text-[10px] font-semibold leading-tight">
                            Secure Payment
                          </p>
                          <p style={{ color: 'var(--color-text-muted)' }} className="text-[9px] mt-0.5">
                            100% protected
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Full Page CTA Footer */}
                  <div
                    style={{ borderTopColor: 'var(--color-border)' }}
                    className="mt-6 pt-4 border-t"
                  >
                    <Link
                      to={`/product/${quickViewProduct.slug}`}
                      onClick={() => setQuickViewProduct(null)}
                      className="sf-btn-outline w-full py-3 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2"
                    >
                      <span>View Complete Product Page</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {quickViewProduct && (
        <>
          <SizeGuideModal
            isOpen={sizeGuideOpen}
            onClose={() => setSizeGuideOpen(false)}
            fitNote={quickViewProduct.fitNote}
          />
          <ImageLightbox
            images={gallery}
            activeIndex={activeImageIdx}
            productName={quickViewProduct.name}
            isOpen={lightboxOpen}
            onClose={() => setLightboxOpen(false)}
            onChangeIndex={setActiveImageIdx}
          />
        </>
      )}
    </>
  );
};
