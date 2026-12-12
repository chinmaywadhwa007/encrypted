import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import type { Product } from '../../types/store';
import { EscCloseButton } from '../product/EscCloseButton';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlistIds,
    isWishlistOpen,
    closeWishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  const { publishedProducts } = useCms();
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState<Product | null>(null);

  const savedProducts = publishedProducts.filter((p) => wishlistIds.includes(p.id));

  const handleClose = () => {
    setPendingDeleteProduct(null);
    closeWishlist();
  };

  const confirmDelete = () => {
    if (!pendingDeleteProduct) return;
    toggleWishlist(pendingDeleteProduct.id);
    setPendingDeleteProduct(null);
  };

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#111111]/50 backdrop-blur-[2px] z-50"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Wishlist"
            style={{
              backgroundColor: 'var(--color-background)',
              color: 'var(--color-text)',
              borderLeft: 'var(--border-width) solid var(--color-border)',
            }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 flex flex-col"
          >
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderBottomColor: 'var(--color-border)',
              }}
              className="px-6 h-16 flex items-center justify-between border-b"
            >
              <div className="flex items-center gap-2.5">
                <Heart style={{ color: 'var(--color-heading)' }} className="w-4 h-4" strokeWidth={1.6} />
                <span
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[11px] font-semibold tracking-[0.24em] uppercase"
                >
                  SAVED PIECES ({savedProducts.length})
                </span>
              </div>
              <EscCloseButton
                onClose={handleClose}
                enabled={isWishlistOpen && !pendingDeleteProduct}
                variant="light"
                label="Close wishlist"
              />
            </div>

            {savedProducts.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
                <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.26em] uppercase">
                  NO SAVED ITEMS
                </p>
                <h3 style={{ color: 'var(--color-heading)' }} className="font-editorial text-3xl mt-3">
                  Curate Your Winter Edit
                </h3>
                <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-3 max-w-xs leading-relaxed">
                  Select the heart icon on any garment to keep track of your favorite
                  seasonal silhouettes.
                </p>
              </div>
            ) : (
              <div
                style={{ borderColor: 'var(--color-border)' }}
                className="flex-1 overflow-y-auto px-6 py-5 divide-y"
              >
                {savedProducts.map((product) => (
                  <div
                    key={product.id}
                    style={{ borderColor: 'var(--color-border)' }}
                    className="py-4 first:pt-0 flex gap-4"
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={handleClose}
                      style={{
                        backgroundColor: 'var(--color-surface-alt)',
                        borderRadius: 'var(--radius-card)',
                      }}
                      className="w-20 h-28 shrink-0 overflow-hidden"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/product/${product.slug}`}
                            onClick={handleClose}
                            style={{ color: 'var(--color-heading)' }}
                            className="text-[13px] font-medium hover:opacity-70"
                          >
                            {product.name}
                          </Link>
                          <p style={{ color: 'var(--color-heading)' }} className="text-[12px] font-semibold mt-1">
                            {formatINR(product.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteProduct(product)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          style={{ color: 'var(--color-text-muted)' }}
                          className="hover:opacity-100 p-1 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          addToCart(
                            product,
                            product.sizes[Math.min(2, product.sizes.length - 1)],
                            product.colors[0],
                            false,
                            e.currentTarget,
                          );
                          handleClose();
                        }}
                        className="sf-btn-outline mt-3 inline-flex items-center justify-center gap-2 py-2 px-3 text-[10px] font-medium tracking-[0.2em] uppercase cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                        MOVE TO BAG
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Delete Permission Confirmation Modal Overlay */}
            <AnimatePresence>
              {pendingDeleteProduct && (
                <div className="absolute inset-0 z-30 flex items-center justify-center p-5">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setPendingDeleteProduct(null)}
                    className="absolute inset-0 bg-[#111111]/60 backdrop-blur-[2px]"
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    role="alertdialog"
                    aria-modal="true"
                    aria-label="Confirm wishlist removal"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-text)',
                      borderColor: 'var(--color-border)',
                      borderRadius: 'var(--radius-card)',
                    }}
                    className="relative z-10 w-full border p-6 shadow-[0_24px_60px_rgba(48,41,35,0.28)]"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span
                        style={{ color: 'var(--color-accent)' }}
                        className="text-[9px] font-semibold tracking-[0.26em] uppercase"
                      >
                        CONFIRM REMOVAL
                      </span>
                      <EscCloseButton
                        onClose={() => setPendingDeleteProduct(null)}
                        enabled={Boolean(pendingDeleteProduct)}
                        variant="light"
                        label="Cancel removal"
                      />
                    </div>

                    <h3
                      style={{ color: 'var(--color-heading)' }}
                      className="font-editorial text-2xl leading-snug"
                    >
                      Remove from saved pieces?
                    </h3>

                    <div
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="mt-4 p-3 border flex items-center gap-3.5"
                    >
                      <img
                        src={pendingDeleteProduct.image}
                        alt={pendingDeleteProduct.name}
                        style={{ backgroundColor: 'var(--color-surface-alt)' }}
                        className="w-12 h-16 object-cover object-top shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          style={{ color: 'var(--color-heading)' }}
                          className="text-[12px] font-medium truncate"
                        >
                          {pendingDeleteProduct.name}
                        </p>
                        <p
                          style={{ color: 'var(--color-heading)' }}
                          className="text-[12px] font-semibold mt-1"
                        >
                          {formatINR(pendingDeleteProduct.price)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteProduct(null)}
                        className="sf-btn-outline py-3 text-[10px] font-semibold tracking-[0.2em] uppercase cursor-pointer"
                      >
                        Keep Saved
                      </button>
                      <button
                        type="button"
                        onClick={confirmDelete}
                        className="sf-btn-primary py-3 text-[10px] font-semibold tracking-[0.2em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
