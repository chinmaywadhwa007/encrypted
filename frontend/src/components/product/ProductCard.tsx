import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '../../types/store';
import { formatINR, getDiscountPercent } from '../../utils/format';
import { getProductBadgeStyle } from '../../utils/badgeStyle';
import { useStore } from '../../context/StoreContext';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ product, index = 0 }) => {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [secondaryLoaded, setSecondaryLoaded] = useState(false);
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();

  const wishlisted = isWishlisted(product.id);
  const activeColor = product.colors[selectedColorIndex] ?? product.colors[0];
  const secondaryImage = product.gallery?.find((img) => Boolean(img) && img !== product.image);
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const maybeVariants =
    'variants' in product && Array.isArray((product as { variants?: { stock?: number }[] }).variants)
      ? (product as { variants: { stock?: number }[] }).variants
      : [];
  const isSoldOut =
    maybeVariants.length > 0 && maybeVariants.every((v) => (v.stock ?? 0) <= 0);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className="sf-product-card group flex flex-col"
    >
      {/* Image Frame */}
      <div
        style={{ backgroundColor: 'var(--color-surface-alt)' }}
        className="sf-product-media relative aspect-[3/4] w-full overflow-hidden"
      >
        <Link to={`/product/${product.slug}`} className="relative block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={`relative z-0 w-full h-full object-cover object-top transition-transform duration-700 ease-out will-change-transform ${
              secondaryImage && secondaryLoaded
                ? 'group-hover:scale-[1.02]'
                : 'group-hover:scale-[1.04]'
            }`}
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              decoding="async"
              onLoad={() => setSecondaryLoaded(true)}
              className={`absolute inset-0 z-[1] w-full h-full object-cover object-top transition-[opacity,transform] duration-500 ease-out will-change-[opacity,transform] scale-[1.01] group-hover:scale-[1.03] ${
                secondaryLoaded
                  ? 'opacity-0 group-hover:opacity-100'
                  : 'opacity-0 pointer-events-none'
              }`}
            />
          )}
        </Link>

        {/* Top Left Editorial Tag */}
        <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 flex flex-col gap-1 sm:gap-1.5 pointer-events-none">
          {isSoldOut ? (
            <span
              style={getProductBadgeStyle('SOLD OUT')}
              className="inline-block text-[8px] sm:text-[9px] font-medium tracking-[0.16em] sm:tracking-[0.2em] uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 border"
            >
              SOLD OUT
            </span>
          ) : (
            <>
              {product.badge && (
                <span
                  style={getProductBadgeStyle(product.badge)}
                  className="inline-block text-[8px] sm:text-[9px] font-medium tracking-[0.16em] sm:tracking-[0.2em] uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 border"
                >
                  {product.badge}
                </span>
              )}
              {discountPercent && !product.badge?.includes('%') && (
                <span
                  style={getProductBadgeStyle('SALE')}
                  className="inline-block text-[8px] sm:text-[9px] font-medium tracking-[0.14em] sm:tracking-[0.18em] uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 border"
                >
                  -{discountPercent}%
                </span>
              )}
            </>
          )}
        </div>

        {/* Top Right Actions: Wishlist & Quick View */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 flex flex-col gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={(e) => toggleWishlist(product.id, e.currentTarget)}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-heading)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-button)',
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 opacity-95 hover:opacity-100 border flex items-center justify-center transition-opacity cursor-pointer"
          >
            <Heart
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 active:scale-90"
              strokeWidth={1.6}
              fill={wishlisted ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-heading)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-button)',
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 opacity-95 hover:opacity-100 border flex items-center justify-center sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-[opacity,transform] duration-300 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Bottom Hover Quick-Add Size Bar (Desktop) */}
        <div
          style={{
            backgroundColor: 'var(--color-nav-bg-translucent)',
            borderTopColor: 'var(--color-border)',
          }}
          className="hidden sm:block absolute inset-x-0 bottom-0 z-10 border-t px-3 py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out will-change-transform"
        >
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[9px] tracking-[0.22em] uppercase text-center mb-2"
          >
            QUICK ADD — {activeColor.name}
          </p>
          <div className="flex items-center justify-center flex-wrap gap-1.5">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={(e) => addToCart(product, size, activeColor, false, e.currentTarget)}
                className="sf-btn-outline min-w-[34px] h-7 px-2 text-[10px] font-medium tracking-[0.12em] uppercase cursor-pointer"
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="pt-3 sm:pt-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/product/${product.slug}`}
              style={{ color: 'var(--color-heading)' }}
              className="text-[12px] sm:text-[13px] font-medium leading-snug hover:opacity-65 transition-opacity line-clamp-1"
            >
              {product.name}
            </Link>
          </div>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[10px] sm:text-[11px] mt-0.5 line-clamp-1"
          >
            {product.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
          {/* Price in INR */}
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span
              style={{ color: 'var(--color-heading)' }}
              className="text-[12px] sm:text-[13px] font-semibold tracking-[0.02em]"
            >
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <span
                style={{ color: 'var(--color-text-muted)' }}
                className="text-[10px] sm:text-[11px] opacity-65 line-through"
              >
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Available colors">
            {product.colors.map((color, idx) => {
              const isSelected = idx === selectedColorIndex;
              return (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  onClick={() => setSelectedColorIndex(idx)}
                  className={`w-3.5 h-3.5 rounded-full transition-all cursor-pointer flex items-center justify-center ${isSelected ? 'scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                  style={{
                    backgroundColor: color.hex,
                    outline: isSelected ? '1px solid var(--color-primary)' : 'none',
                    outlineOffset: '2px',
                    border: '1px solid rgba(128,128,128,0.35)',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </motion.article>
  );
});
ProductCard.displayName = 'ProductCard';
