import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import type { CartItem } from '../../types/store';
import { EscCloseButton } from '../product/EscCloseButton';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    toggleWishlist,
    isWishlisted,
    showToast,
  } = useStore();
  const { state, validateCoupon } = useCms();

  const freeShippingThreshold = state.settings.freeShippingThreshold;
  const flatShippingFee = state.settings.flatShippingFee;

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState<CartItem | null>(null);

  const couponEval = appliedPromo ? validateCoupon(appliedPromo, cartSubtotal) : null;
  const discount = couponEval?.valid ? couponEval.discount : 0;
  const shipping = cartSubtotal >= freeShippingThreshold || cartSubtotal === 0 ? 0 : flatShippingFee;
  const total = Math.max(0, cartSubtotal - discount + shipping);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCoupon(promoCode, cartSubtotal);
    if (res.valid && res.coupon) {
      setAppliedPromo(res.coupon.code);
      setPromoError(null);
      setPromoCode('');
    } else {
      setPromoError(res.message || 'Invalid promo code. Try WINTER2026.');
    }
  };

  const handleCheckout = () => {
    const promoToCarry = appliedPromo;
    setPendingDeleteItem(null);
    closeCart();
    navigate('/checkout', {
      state: promoToCarry ? { promoCode: promoToCarry } : undefined,
    });
  };

  const handleClose = () => {
    setPendingDeleteItem(null);
    closeCart();
  };

  const handleDecrease = (item: CartItem) => {
    if (item.quantity <= 1) {
      setPendingDeleteItem(item);
    } else {
      updateQuantity(item.key, -1);
    }
  };

  const confirmDelete = () => {
    if (!pendingDeleteItem) return;
    removeFromCart(pendingDeleteItem.key);
    showToast(`Removed ${pendingDeleteItem.product.name} from bag`);
    setPendingDeleteItem(null);
  };

  const moveToWishlistAndRemove = () => {
    if (!pendingDeleteItem) return;
    if (!isWishlisted(pendingDeleteItem.product.id)) {
      toggleWishlist(pendingDeleteItem.product.id);
    }
    removeFromCart(pendingDeleteItem.key);
    showToast(`Moved ${pendingDeleteItem.product.name} to wishlist`);
    setPendingDeleteItem(null);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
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
            aria-label="Shopping Bag"
            style={{
              backgroundColor: 'var(--color-background)',
              color: 'var(--color-text)',
              borderLeft: 'var(--border-width) solid var(--color-border)',
            }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 flex flex-col"
          >
            {/* Header */}
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderBottomColor: 'var(--color-border)',
              }}
              className="px-6 h-16 flex items-center justify-between border-b"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  style={{ color: 'var(--color-heading)' }}
                  className="w-4 h-4"
                  strokeWidth={1.6}
                />
                <span
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[11px] font-semibold tracking-[0.24em] uppercase"
                >
                  SHOPPING BAG ({cartCount})
                </span>
              </div>
              <EscCloseButton
                onClose={handleClose}
                enabled={isCartOpen && !pendingDeleteItem}
                variant="light"
                label="Close shopping bag"
              />
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
                <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.26em] uppercase">
                  YOUR BAG IS EMPTY
                </p>
                <h3 style={{ color: 'var(--color-heading)' }} className="font-editorial text-3xl mt-3">
                  Begin Your Winter Edit
                </h3>
                <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-3 max-w-xs leading-relaxed">
                  Explore tailored wool coats, fine merino knitwear, and architectural
                  everyday layers.
                </p>
                <Link
                  to="/shop"
                  onClick={handleClose}
                  className="sf-btn-primary mt-8 inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  EXPLORE COLLECTION
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            ) : (
              <>
                {/* Free Shipping Bar */}
                <div
                  style={{
                    backgroundColor: 'var(--color-surface-alt)',
                    borderBottomColor: 'var(--color-border)',
                  }}
                  className="px-6 py-3.5 border-b"
                >
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[10px] tracking-[0.18em] uppercase text-center"
                  >
                    {remainingForFreeShipping === 0
                      ? 'COMPLIMENTARY EXPRESS DELIVERY UNLOCKED'
                      : `ADD ${formatINR(remainingForFreeShipping)} MORE FOR COMPLIMENTARY EXPRESS DELIVERY`}
                  </p>
                  <div
                    style={{ backgroundColor: 'var(--color-border)' }}
                    className="mt-2 h-[2px] w-full overflow-hidden"
                  >
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        width: `${
                          freeShippingThreshold > 0
                            ? Math.min(100, (cartSubtotal / freeShippingThreshold) * 100)
                            : 100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Items */}
                <div
                  style={{ borderColor: 'var(--color-border)' }}
                  className="flex-1 overflow-y-auto px-6 py-5 divide-y"
                >
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      style={{ borderColor: 'var(--color-border)' }}
                      className="py-4 first:pt-0 flex gap-4"
                    >
                      <Link
                        to={`/product/${item.product.slug}`}
                        onClick={handleClose}
                        style={{
                          backgroundColor: 'var(--color-surface-alt)',
                          borderRadius: 'var(--radius-card)',
                        }}
                        className="w-20 h-28 shrink-0 overflow-hidden"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </Link>
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/product/${item.product.slug}`}
                              onClick={handleClose}
                              style={{ color: 'var(--color-heading)' }}
                              className="text-[13px] font-medium leading-snug hover:opacity-70"
                            >
                              {item.product.name}
                            </Link>
                            <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-1">
                              {item.color.name} / Size {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteItem(item)}
                            aria-label={`Remove ${item.product.name}`}
                            style={{ color: 'var(--color-text-muted)' }}
                            className="hover:opacity-100 p-1 transition-opacity cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div
                            style={{
                              backgroundColor: 'var(--color-surface)',
                              borderColor: 'var(--color-border)',
                              borderRadius: 'var(--radius-button)',
                            }}
                            className="inline-flex items-center border"
                          >
                            <button
                              type="button"
                              onClick={() => handleDecrease(item)}
                              aria-label="Decrease quantity"
                              style={{ color: 'var(--color-heading)' }}
                              className="w-7 h-7 flex items-center justify-center hover:opacity-70 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span
                              style={{ color: 'var(--color-heading)' }}
                              className="w-8 text-center text-[11px] font-medium"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label="Increase quantity"
                              style={{ color: 'var(--color-heading)' }}
                              className="w-7 h-7 flex items-center justify-center hover:opacity-70 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span
                            style={{ color: 'var(--color-heading)' }}
                            className="text-[13px] font-semibold"
                          >
                            {formatINR(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer Totals */}
                <div
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderTopColor: 'var(--color-border)',
                  }}
                  className="p-6 border-t space-y-4"
                >
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo code (WINTER2026)"
                      className="sf-input flex-1 px-3 py-2 text-[12px]"
                    />
                    <button
                      type="submit"
                      className="sf-btn-outline px-4 text-[10px] font-medium tracking-[0.2em] uppercase cursor-pointer"
                    >
                      APPLY
                    </button>
                  </form>
                  {promoError && (
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
                      {promoError}
                    </p>
                  )}
                  {appliedPromo && (
                    <p
                      style={{ color: 'var(--color-heading)' }}
                      className="text-[11px] flex items-center justify-between"
                    >
                      <span>
                        Code {appliedPromo} applied ({formatINR(discount)} off)
                      </span>
                      <button
                        type="button"
                        onClick={() => setAppliedPromo(null)}
                        className="underline opacity-75 hover:opacity-100 cursor-pointer"
                      >
                        Remove
                      </button>
                    </p>
                  )}

                  <div
                    style={{ borderTopColor: 'var(--color-border)' }}
                    className="space-y-2 pt-2 border-t text-[12px]"
                  >
                    <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatINR(cartSubtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div style={{ color: 'var(--color-accent)' }} className="flex justify-between">
                        <span>Promo ({appliedPromo})</span>
                        <span>-{formatINR(discount)}</span>
                      </div>
                    )}
                    <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
                      <span>Express Shipping</span>
                      <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
                    </div>
                    <div
                      style={{
                        borderTopColor: 'var(--color-border)',
                        color: 'var(--color-heading)',
                      }}
                      className="flex justify-between text-[14px] font-semibold pt-2 border-t"
                    >
                      <span className="tracking-[0.14em] uppercase">Total</span>
                      <span>{formatINR(total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="sf-btn-primary w-full py-4 text-[11px] font-medium tracking-[0.24em] uppercase flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <span>PROCEED TO CHECKOUT</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </>
            )}

            {/* Delete Permission Confirmation Modal Overlay */}
            <AnimatePresence>
              {pendingDeleteItem && (
                <div className="absolute inset-0 z-30 flex items-center justify-center p-5">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setPendingDeleteItem(null)}
                    className="absolute inset-0 bg-[#111111]/60 backdrop-blur-[2px]"
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    role="alertdialog"
                    aria-modal="true"
                    aria-label="Confirm item removal"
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
                        onClose={() => setPendingDeleteItem(null)}
                        enabled={Boolean(pendingDeleteItem)}
                        variant="light"
                        label="Cancel removal"
                      />
                    </div>

                    <h3
                      style={{ color: 'var(--color-heading)' }}
                      className="font-editorial text-2xl leading-snug"
                    >
                      Remove this piece from your bag?
                    </h3>
                    <p
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[12px] mt-2 leading-relaxed"
                    >
                      Confirm if you want to remove this garment or move it to your
                      saved wishlist for later.
                    </p>

                    {/* Preview of Item Being Removed */}
                    <div
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                      }}
                      className="mt-4 p-3 border flex items-center gap-3.5"
                    >
                      <img
                        src={pendingDeleteItem.product.image}
                        alt={pendingDeleteItem.product.name}
                        style={{ backgroundColor: 'var(--color-surface-alt)' }}
                        className="w-12 h-16 object-cover object-top shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          style={{ color: 'var(--color-heading)' }}
                          className="text-[12px] font-medium truncate"
                        >
                          {pendingDeleteItem.product.name}
                        </p>
                        <p
                          style={{ color: 'var(--color-text-muted)' }}
                          className="text-[11px] mt-0.5"
                        >
                          {pendingDeleteItem.color.name} · Size {pendingDeleteItem.size}
                        </p>
                        <p
                          style={{ color: 'var(--color-heading)' }}
                          className="text-[12px] font-semibold mt-1"
                        >
                          {formatINR(pendingDeleteItem.product.price * pendingDeleteItem.quantity)}
                        </p>
                      </div>
                    </div>

                    {/* Permission Actions */}
                    <div className="mt-5 space-y-2.5">
                      <button
                        type="button"
                        onClick={confirmDelete}
                        className="sf-btn-primary w-full py-3 text-[10px] font-semibold tracking-[0.22em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Yes, Remove Item</span>
                      </button>

                      <button
                        type="button"
                        onClick={moveToWishlistAndRemove}
                        className="sf-btn-outline w-full py-3 text-[10px] font-semibold tracking-[0.22em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Move to Wishlist Instead</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPendingDeleteItem(null)}
                        style={{ color: 'var(--color-text-muted)' }}
                        className="w-full py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:opacity-100 opacity-80 transition-opacity cursor-pointer"
                      >
                        Keep in Bag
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
