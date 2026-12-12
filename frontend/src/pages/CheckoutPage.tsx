import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  Gift,
  Lock,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCms } from '../context/CmsContext';
import { formatINR } from '../utils/format';
import type { CartItem } from '../types/store';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi NCR',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const INDIAN_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India (SBI)',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'IndusInd Bank',
];

type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'cod';
type DeliveryTier = 'standard' | 'priority';

const checkoutSchema = z.object({
  email: z.string().trim().email('Enter a valid email address for order updates'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{10,16}$/, 'Enter a valid 10-digit Indian mobile number'),
  firstName: z.string().trim().min(2, 'First name is required'),
  lastName: z.string().trim().min(2, 'Last name is required'),
  addressLine1: z.string().trim().min(5, 'Enter street address, building, or house number'),
  addressLine2: z.string().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().min(2, 'Select a state'),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code'),
  notes: z.string().optional(),
  newsletterOptIn: z.boolean(),
  giftPackaging: z.boolean(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface PlacedOrderReceipt {
  orderId: string;
  placedAt: string;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  deliveryLabel: string;
  paymentLabel: string;
  paymentStatus: 'Paid' | 'Pending';
  giftPackaging: boolean;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  taxIncluded: number;
  total: number;
  promoCode?: string | null;
}

export const CheckoutPage: React.FC = () => {
  const location = useLocation();
  const routeState = (location.state as { promoCode?: string } | null) ?? null;

  const {
    cart,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    openCart,
    showToast,
  } = useStore();
  const { state, validateCoupon, createStorefrontOrder, addSubscriber } = useCms();

  const gateways = state.settings.paymentGateways;
  const availableMethods = useMemo<PaymentMethodId[]>(() => {
    const list: PaymentMethodId[] = [];
    if (gateways.upi || gateways.razorpay) list.push('upi');
    if (gateways.cards) list.push('card');
    if (gateways.netbanking) list.push('netbanking');
    if (gateways.cod) list.push('cod');
    return list.length > 0 ? list : ['upi', 'card'];
  }, [gateways]);

  const [deliveryTier, setDeliveryTier] = useState<DeliveryTier>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(availableMethods[0]);
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState(INDIAN_BANKS[0]);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(routeState?.promoCode ?? null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<PlacedOrderReceipt | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: '',
      phone: '+91 ',
      firstName: '',
      lastName: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: 'Maharashtra',
      pincode: '',
      notes: '',
      newsletterOptIn: true,
      giftPackaging: false,
    },
  });

  // Pricing calculations synchronized with Admin Store Settings & Admin Coupons
  const freeThreshold = state.settings.freeShippingThreshold;
  const flatFee = state.settings.flatShippingFee;
  const qualifiesFreeStandard = cartSubtotal >= freeThreshold;

  const standardShippingCost = qualifiesFreeStandard || cartSubtotal === 0 ? 0 : flatFee;
  const priorityShippingCost = qualifiesFreeStandard ? 299 : flatFee + 299;
  const shippingCost =
    cartSubtotal === 0
      ? 0
      : deliveryTier === 'priority'
        ? priorityShippingCost
        : standardShippingCost;

  const couponEval = appliedPromo ? validateCoupon(appliedPromo, cartSubtotal) : null;
  const discountAmount = couponEval?.valid ? couponEval.discount : 0;
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + shippingCost);
  const includedTax = Math.round((grandTotal * state.settings.taxRatePercent) / (100 + state.settings.taxRatePercent));
  const codAllowed = grandTotal <= 25000;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCoupon(promoInput, cartSubtotal);
    if (res.valid && res.coupon) {
      setAppliedPromo(res.coupon.code);
      setPromoError(null);
      setPromoInput('');
      showToast(`Promo ${res.coupon.code} applied`);
    } else {
      setPromoError(res.message || 'Invalid promo code. Try WINTER2026.');
    }
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const validatePaymentDetails = (): { ok: boolean; label: string; status: 'Paid' | 'Pending' } => {
    if (paymentMethod === 'upi') {
      const cleaned = upiId.trim();
      if (cleaned && !cleaned.includes('@')) {
        setPaymentError('Enter a valid UPI ID (e.g. name@okhdfcbank) or leave blank for QR/App intent.');
        return { ok: false, label: '', status: 'Paid' };
      }
      setPaymentError(null);
      return {
        ok: true,
        label: cleaned ? `Razorpay UPI (${cleaned})` : 'Razorpay UPI Instant',
        status: 'Paid',
      };
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (digits.length < 12) {
        setPaymentError('Enter a valid card number (12–16 digits for demo checkout).');
        return { ok: false, label: '', status: 'Paid' };
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setPaymentError('Enter card expiry in MM/YY format.');
        return { ok: false, label: '', status: 'Paid' };
      }
      if (cardCvv.trim().length < 3) {
        setPaymentError('Enter a 3 or 4 digit security code (CVV).');
        return { ok: false, label: '', status: 'Paid' };
      }
      setPaymentError(null);
      return {
        ok: true,
        label: `Card ending •••• ${digits.slice(-4)}`,
        status: 'Paid',
      };
    }

    if (paymentMethod === 'netbanking') {
      setPaymentError(null);
      return {
        ok: true,
        label: `NetBanking — ${selectedBank}`,
        status: 'Paid',
      };
    }

    if (!codAllowed) {
      setPaymentError('Cash on Delivery is available only for orders up to ₹25,000.');
      return { ok: false, label: '', status: 'Pending' };
    }
    setPaymentError(null);
    return {
      ok: true,
      label: 'Cash on Delivery (COD)',
      status: 'Pending',
    };
  };

  const onSubmitCheckout = (values: CheckoutFormValues) => {
    if (cart.length === 0) return;
    const payCheck = validatePaymentDetails();
    if (!payCheck.ok) return;

    setIsSubmitting(true);
    const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`;
    const fullAddress = [
      values.addressLine1.trim(),
      values.addressLine2?.trim(),
      `${values.city.trim()}, ${values.state} ${values.pincode.trim()}`,
      'India',
    ]
      .filter(Boolean)
      .join(', ');

    const combinedNotes = [
      values.giftPackaging ? 'Complimentary Linen Archive Gift Packaging requested' : '',
      deliveryTier === 'priority' ? 'Priority Next-Day Air Dispatch' : '',
      values.notes?.trim() || '',
    ]
      .filter(Boolean)
      .join(' · ');

    const snapshotItems = structuredClone(cart);

    window.setTimeout(() => {
      const orderId = createStorefrontOrder({
        customerName: fullName,
        customerEmail: values.email,
        customerPhone: values.phone,
        city: values.city,
        shippingAddress: fullAddress,
        items: snapshotItems.map((it) => ({
          product: it.product,
          size: it.size,
          colorName: it.color.name,
          quantity: it.quantity,
        })),
        subtotal: cartSubtotal,
        shipping: shippingCost,
        discount: discountAmount,
        total: grandTotal,
        paymentMethod: payCheck.label,
        paymentStatus: payCheck.status,
        notes: combinedNotes || undefined,
        couponCode: appliedPromo,
      });

      if (values.newsletterOptIn) {
        addSubscriber(values.email, 'Checkout Opt-in');
      }

      setReceipt({
        orderId,
        placedAt: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        customerName: fullName,
        email: values.email,
        phone: values.phone,
        shippingAddress: fullAddress,
        deliveryLabel:
          deliveryTier === 'priority'
            ? 'Priority Next-Day Air (1–2 business days)'
            : `Express Air Delivery (${state.settings.deliveryTimelineText})`,
        paymentLabel: payCheck.label,
        paymentStatus: payCheck.status,
        giftPackaging: values.giftPackaging,
        notes: values.notes?.trim() || undefined,
        items: snapshotItems,
        subtotal: cartSubtotal,
        discount: discountAmount,
        shipping: shippingCost,
        taxIncluded: includedTax,
        total: grandTotal,
        promoCode: appliedPromo,
      });

      clearCart();
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 550);
  };

  // =========================================================================
  // VIEW A: FULL ORDER CONFIRMATION RECEIPT
  // =========================================================================
  if (receipt) {
    return (
      <main
        style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
        className="min-h-[82vh] py-14 lg:py-20"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="sf-surface p-7 sm:p-10 lg:p-12"
          >
            {/* Confirmation Header */}
            <div
              style={{ borderBottomColor: 'var(--color-border)' }}
              className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span
                    style={{
                      backgroundColor: 'var(--color-btn-bg)',
                      color: 'var(--color-btn-text)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="w-9 h-9 flex items-center justify-center shrink-0"
                  >
                    <Check className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <div>
                    <p
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] font-semibold tracking-[0.26em] uppercase"
                    >
                      ORDER CONFIRMED — #{receipt.orderId}
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-0.5">
                      Placed on {receipt.placedAt}
                    </p>
                  </div>
                </div>

                <h1
                  style={{ color: 'var(--color-heading)' }}
                  className="font-editorial text-3xl sm:text-5xl font-light mt-5 leading-tight"
                >
                  Thank you, {receipt.customerName.split(' ')[0]}.
                </h1>
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[13px] sm:text-[14px] mt-2.5 max-w-xl leading-relaxed"
                >
                  Your ENCRIPTED Winter 2026 order is confirmed and queued for atelier inspection.
                  A confirmation receipt has been prepared for{' '}
                  <strong style={{ color: 'var(--color-heading)' }}>{receipt.email}</strong>.
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="sf-btn-outline inline-flex items-center gap-2 px-4 py-2.5 text-[10px] font-medium tracking-[0.18em] uppercase self-start cursor-pointer print:hidden"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
            </div>

            {/* Shipping & Payment Dossier */}
            <div
              style={{ borderBottomColor: 'var(--color-border)' }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 py-7 border-b text-[12px]"
            >
              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-semibold tracking-[0.22em] uppercase mb-2"
                >
                  DELIVER TO
                </p>
                <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                  {receipt.customerName}
                </p>
                <p style={{ color: 'var(--color-text-muted)' }} className="mt-1 leading-relaxed">
                  {receipt.shippingAddress}
                </p>
                <p style={{ color: 'var(--color-text-muted)' }} className="mt-1">
                  {receipt.phone}
                </p>
              </div>

              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-semibold tracking-[0.22em] uppercase mb-2"
                >
                  DISPATCH METHOD
                </p>
                <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                  {receipt.deliveryLabel}
                </p>
                {receipt.giftPackaging && (
                  <p style={{ color: 'var(--color-text-muted)' }} className="mt-1.5">
                    • Archive linen gift packaging included
                  </p>
                )}
                {receipt.notes && (
                  <p style={{ color: 'var(--color-text-muted)' }} className="mt-1.5 italic">
                    Note: “{receipt.notes}”
                  </p>
                )}
              </div>

              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-semibold tracking-[0.22em] uppercase mb-2"
                >
                  PAYMENT
                </p>
                <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                  {receipt.paymentLabel}
                </p>
                <p style={{ color: 'var(--color-text-muted)' }} className="mt-1">
                  Status: {receipt.paymentStatus}
                </p>
              </div>
            </div>

            {/* Ordered Pieces */}
            <div style={{ borderBottomColor: 'var(--color-border)' }} className="py-7 border-b">
              <p
                style={{ color: 'var(--color-accent)' }}
                className="text-[10px] font-semibold tracking-[0.22em] uppercase mb-4"
              >
                ORDERED PIECES ({receipt.items.reduce((s, i) => s + i.quantity, 0)})
              </p>
              <div style={{ borderColor: 'var(--color-border)' }} className="divide-y">
                {receipt.items.map((item) => (
                  <div
                    key={item.key}
                    style={{ borderColor: 'var(--color-border)' }}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-4"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      style={{
                        backgroundColor: 'var(--color-surface-alt)',
                        borderRadius: 'var(--radius-card)',
                      }}
                      className="w-14 h-18 object-cover object-top shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium truncate">
                        {item.product.name}
                      </p>
                      <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-0.5">
                        {item.color.name} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span style={{ color: 'var(--color-heading)' }} className="text-[13px] font-semibold shrink-0">
                      {formatINR(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Totals */}
            <div className="pt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
              <div className="space-y-2 text-[12px] w-full sm:max-w-xs">
                <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(receipt.subtotal)}</span>
                </div>
                {receipt.discount > 0 && (
                  <div style={{ color: 'var(--color-accent)' }} className="flex justify-between">
                    <span>Promo ({receipt.promoCode})</span>
                    <span>−{formatINR(receipt.discount)}</span>
                  </div>
                )}
                <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
                  <span>Delivery</span>
                  <span>{receipt.shipping === 0 ? 'Complimentary' : formatINR(receipt.shipping)}</span>
                </div>
                <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
                  <span>Included GST ({state.settings.taxRatePercent}%)</span>
                  <span>{formatINR(receipt.taxIncluded)}</span>
                </div>
                <div
                  style={{ borderTopColor: 'var(--color-border)', color: 'var(--color-heading)' }}
                  className="pt-3 border-t flex justify-between text-[15px] font-semibold"
                >
                  <span className="tracking-[0.14em] uppercase">Total Paid</span>
                  <span>{formatINR(receipt.total)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 print:hidden">
                <Link
                  to={`/track-order?id=${encodeURIComponent(receipt.orderId)}`}
                  className="sf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  <span>Track Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/shop"
                  className="sf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    );
  }

  // =========================================================================
  // VIEW B: EMPTY BAG GUARD
  // =========================================================================
  if (cart.length === 0) {
    return (
      <main
        style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
        className="min-h-[75vh] flex items-center justify-center px-4 py-20"
      >
        <div className="sf-surface max-w-md w-full p-10 text-center">
          <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.28em] uppercase">
            CHECKOUT
          </p>
          <h1 style={{ color: 'var(--color-heading)' }} className="font-editorial text-4xl font-light mt-3">
            Your Bag Is Empty
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-3 leading-relaxed">
            Add tailored outerwear, merino knitwear, or winter accessories to your shopping bag
            before checking out.
          </p>
          <Link
            to="/shop"
            className="sf-btn-primary mt-7 inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase"
          >
            <span>Explore The Winter Edit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>
    );
  }

  // =========================================================================
  // VIEW C: MAIN LUXURY CHECKOUT PAGE
  // =========================================================================
  const renderOrderSummaryContent = () => (
    <div className="space-y-5">
      {/* Items List */}
      <div style={{ borderColor: 'var(--color-border)' }} className="divide-y max-h-[340px] overflow-y-auto pr-1">
        {cart.map((item) => (
          <div
            key={item.key}
            style={{ borderColor: 'var(--color-border)' }}
            className="py-3.5 first:pt-0 flex gap-3.5"
          >
            <Link
              to={`/product/${item.product.slug}`}
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                borderRadius: 'var(--radius-card)',
              }}
              className="relative w-16 h-22 shrink-0 overflow-hidden"
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                className="w-full h-full object-cover object-top"
              />
            </Link>

            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    to={`/product/${item.product.slug}`}
                    style={{ color: 'var(--color-heading)' }}
                    className="block text-[12px] font-medium truncate hover:opacity-75"
                  >
                    {item.product.name}
                  </Link>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-0.5">
                    {item.color.name} · Size {item.size}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.key)}
                  aria-label={`Remove ${item.product.name}`}
                  style={{ color: 'var(--color-text-muted)' }}
                  className="p-0.5 hover:opacity-100 opacity-65 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between mt-2">
                <div
                  style={{
                    borderColor: 'var(--color-border)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  className="inline-flex items-center border"
                >
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, -1)}
                    aria-label="Decrease quantity"
                    className="w-6 h-6 flex items-center justify-center hover:opacity-70 cursor-pointer"
                  >
                    <Minus className="w-2.5 h-2.5" />
                  </button>
                  <span className="w-6 text-center text-[11px] font-medium">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, 1)}
                    aria-label="Increase quantity"
                    className="w-6 h-6 flex items-center justify-center hover:opacity-70 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                  </button>
                </div>
                <span style={{ color: 'var(--color-heading)' }} className="text-[12px] font-semibold">
                  {formatINR(item.product.price * item.quantity)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Promo Code Input */}
      <div style={{ borderTopColor: 'var(--color-border)' }} className="pt-4 border-t">
        <form onSubmit={handleApplyPromo} className="flex gap-2">
          <div className="relative flex-1">
            <Tag
              style={{ color: 'var(--color-accent)' }}
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Promo code (e.g. WINTER2026)"
              className="sf-input w-full pl-9 pr-3 py-2.5 text-[12px]"
            />
          </div>
          <button
            type="submit"
            className="sf-btn-outline px-4 text-[10px] font-medium tracking-[0.2em] uppercase cursor-pointer"
          >
            Apply
          </button>
        </form>

        {promoError && (
          <p className="text-[11px] text-[#8A2C2C] mt-1.5">{promoError}</p>
        )}

        {appliedPromo && couponEval?.valid && (
          <div
            style={{
              backgroundColor: 'var(--color-surface-alt)',
              borderRadius: 'var(--radius-button)',
            }}
            className="mt-2.5 px-3 py-2 flex items-center justify-between text-[11px]"
          >
            <span style={{ color: 'var(--color-heading)' }}>
              Code <strong>{appliedPromo}</strong> applied (−{formatINR(discountAmount)})
            </span>
            <button
              type="button"
              onClick={() => setAppliedPromo(null)}
              style={{ color: 'var(--color-text-muted)' }}
              className="underline hover:opacity-100 cursor-pointer"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {/* Breakdown */}
      <div
        style={{ borderTopColor: 'var(--color-border)' }}
        className="pt-4 border-t space-y-2.5 text-[12px]"
      >
        <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
          <span>Subtotal ({cartCount} {cartCount === 1 ? 'piece' : 'pieces'})</span>
          <span style={{ color: 'var(--color-heading)' }}>{formatINR(cartSubtotal)}</span>
        </div>

        {discountAmount > 0 && (
          <div style={{ color: 'var(--color-accent)' }} className="flex justify-between">
            <span>Promotional Privilege ({appliedPromo})</span>
            <span>−{formatINR(discountAmount)}</span>
          </div>
        )}

        <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between">
          <span>{deliveryTier === 'priority' ? 'Priority Next-Day Air' : 'Express Air Shipping'}</span>
          <span style={{ color: 'var(--color-heading)' }}>
            {shippingCost === 0 ? 'Complimentary' : formatINR(shippingCost)}
          </span>
        </div>

        <div style={{ color: 'var(--color-text-muted)' }} className="flex justify-between text-[11px]">
          <span>Included GST ({state.settings.taxRatePercent}%)</span>
          <span>{formatINR(includedTax)}</span>
        </div>

        <div
          style={{ borderTopColor: 'var(--color-border)', color: 'var(--color-heading)' }}
          className="pt-3.5 border-t flex items-baseline justify-between"
        >
          <span className="text-[12px] font-semibold tracking-[0.18em] uppercase">Total</span>
          <div className="text-right">
            <span className="text-[10px] tracking-[0.14em] uppercase opacity-65 mr-1.5">INR</span>
            <span className="text-xl font-semibold">{formatINR(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Atelier Guarantees */}
      <div
        style={{
          borderTopColor: 'var(--color-border)',
          color: 'var(--color-text-muted)',
        }}
        className="pt-4 border-t grid grid-cols-3 gap-2 text-center text-[10px]"
      >
        <div className="flex flex-col items-center gap-1">
          <Truck style={{ color: 'var(--color-heading)' }} className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Free over {formatINR(freeThreshold)}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <RotateCcw style={{ color: 'var(--color-heading)' }} className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>14-day returns</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <ShieldCheck style={{ color: 'var(--color-heading)' }} className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Encrypted pay</span>
        </div>
      </div>
    </div>
  );

  return (
    <main
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
      className="min-h-screen pb-24"
    >
      {/* Top Editorial Checkout Bar */}
      <section
        style={{
          backgroundColor: 'var(--color-surface-alt)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
        className="py-8 lg:py-10"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={openCart}
                style={{ color: 'var(--color-text-muted)' }}
                className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.2em] uppercase hover:opacity-100 mb-3 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Shopping Bag</span>
              </button>
              <h1
                style={{ color: 'var(--color-heading)' }}
                className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-light leading-none"
              >
                Checkout
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-[10px] tracking-[0.2em] uppercase">
              <div className="hidden sm:flex items-center gap-3">
                <span style={{ color: 'var(--color-heading)' }} className="font-semibold">
                  01 Shipping
                </span>
                <span style={{ color: 'var(--color-accent)' }}>/</span>
                <span style={{ color: 'var(--color-heading)' }} className="font-semibold">
                  02 Payment
                </span>
                <span style={{ color: 'var(--color-accent)' }}>/</span>
                <span style={{ color: 'var(--color-text-muted)' }}>03 Confirmation</span>
              </div>
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-heading)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border text-[9px] tracking-[0.18em]"
              >
                <Lock className="w-3 h-3" />
                <span>SSL ENCRYPTED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Collapsible Order Summary Bar */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
        className="lg:hidden"
      >
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((o) => !o)}
          className="w-full px-4 sm:px-8 py-4 flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase">
            <span style={{ color: 'var(--color-heading)' }}>
              {mobileSummaryOpen ? 'Hide Order Summary' : `Show Order Summary (${cartCount})`}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${mobileSummaryOpen ? 'rotate-180' : ''}`}
            />
          </div>
          <span style={{ color: 'var(--color-heading)' }} className="text-[15px] font-semibold">
            {formatINR(grandTotal)}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div
            style={{ borderTopColor: 'var(--color-border)' }}
            className="px-4 sm:px-8 pb-6 pt-4 border-t"
          >
            {renderOrderSummaryContent()}
          </div>
        )}
      </div>

      {/* Main 2-Column Checkout Form & Sticky Summary */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Structured Checkout Form */}
          <form
            onSubmit={handleSubmit(onSubmitCheckout)}
            noValidate
            className="lg:col-span-7 space-y-8"
          >
            {/* 01. CONTACT INFORMATION */}
            <section className="sf-surface p-6 sm:p-8 space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[10px] font-semibold tracking-[0.24em] uppercase"
                  >
                    STEP 01
                  </p>
                  <h2
                    style={{ color: 'var(--color-heading)' }}
                    className="font-editorial text-2xl sm:text-3xl font-light mt-1"
                  >
                    Contact Details
                  </h2>
                </div>
                <span style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
                  Required for AWB tracking
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    {...register('email')}
                    placeholder="client@domain.com"
                    className="sf-input w-full px-3.5 py-3 text-[13px]"
                  />
                  {errors.email && (
                    <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    Mobile Number (India) *
                  </label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    {...register('phone')}
                    placeholder="+91 98200 10026"
                    className="sf-input w-full px-3.5 py-3 text-[13px]"
                  />
                  {errors.phone && (
                    <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.phone.message}</p>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-[12px] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  {...register('newsletterOptIn')}
                  className="w-4 h-4 accent-current"
                />
                <span style={{ color: 'var(--color-text-muted)' }}>
                  Receive private access to Winter 2026 archive drops &amp; restock notifications
                </span>
              </label>
            </section>

            {/* 02. SHIPPING ADDRESS */}
            <section className="sf-surface p-6 sm:p-8 space-y-5">
              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-semibold tracking-[0.24em] uppercase"
                >
                  STEP 02
                </p>
                <h2
                  style={{ color: 'var(--color-heading)' }}
                  className="font-editorial text-2xl sm:text-3xl font-light mt-1"
                >
                  Shipping Address
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    First Name *
                  </label>
                  <input
                    type="text"
                    autoComplete="given-name"
                    {...register('firstName')}
                    placeholder="Aarav"
                    className="sf-input w-full px-3.5 py-3 text-[13px]"
                  />
                  {errors.firstName && (
                    <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    Last Name *
                  </label>
                  <input
                    type="text"
                    autoComplete="family-name"
                    {...register('lastName')}
                    placeholder="Mehta"
                    className="sf-input w-full px-3.5 py-3 text-[13px]"
                  />
                  {errors.lastName && (
                    <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  style={{ color: 'var(--color-text-muted)' }}
                  className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                >
                  Street Address / House No. &amp; Building *
                </label>
                <input
                  type="text"
                  autoComplete="address-line1"
                  {...register('addressLine1')}
                  placeholder="14 Pali Hill, Bandra West"
                  className="sf-input w-full px-3.5 py-3 text-[13px]"
                />
                {errors.addressLine1 && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.addressLine1.message}</p>
                )}
              </div>

              <div>
                <label
                  style={{ color: 'var(--color-text-muted)' }}
                  className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                >
                  Apartment, Floor, or Landmark (Optional)
                </label>
                <input
                  type="text"
                  autoComplete="address-line2"
                  {...register('addressLine2')}
                  placeholder="Near Pali Market"
                  className="sf-input w-full px-3.5 py-3 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    City *
                  </label>
                  <input
                    type="text"
                    autoComplete="address-level2"
                    {...register('city')}
                    placeholder="Mumbai"
                    className="sf-input w-full px-3.5 py-3 text-[13px]"
                  />
                  {errors.city && (
                    <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    State *
                  </label>
                  <select
                    {...register('state')}
                    className="sf-input w-full px-3.5 py-3 text-[13px]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  >
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    {...register('pincode')}
                    placeholder="400050"
                    className="sf-input w-full px-3.5 py-3 text-[13px] font-mono"
                  />
                  {errors.pincode && (
                    <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.pincode.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  style={{ color: 'var(--color-text-muted)' }}
                  className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                >
                  Delivery or Gift Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  {...register('notes')}
                  placeholder="e.g. Deliver after 5 PM, or include a handwritten gift card..."
                  className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                />
              </div>
            </section>

            {/* 03. DELIVERY SPEED & PACKAGING */}
            <section className="sf-surface p-6 sm:p-8 space-y-4">
              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] font-semibold tracking-[0.24em] uppercase"
                >
                  STEP 03
                </p>
                <h2
                  style={{ color: 'var(--color-heading)' }}
                  className="font-editorial text-2xl sm:text-3xl font-light mt-1"
                >
                  Delivery Method
                </h2>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setDeliveryTier('standard')}
                  style={{
                    borderColor:
                      deliveryTier === 'standard' ? 'var(--color-primary)' : 'var(--color-border)',
                    backgroundColor:
                      deliveryTier === 'standard' ? 'var(--color-surface-alt)' : 'transparent',
                    borderRadius: 'var(--radius-card)',
                  }}
                  className="w-full p-4 border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span
                      style={{
                        borderColor: 'var(--color-primary)',
                        backgroundColor:
                          deliveryTier === 'standard' ? 'var(--color-primary)' : 'transparent',
                      }}
                      className="mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                    >
                      {deliveryTier === 'standard' && (
                        <span
                          style={{ backgroundColor: 'var(--color-background)' }}
                          className="w-1.5 h-1.5 rounded-full"
                        />
                      )}
                    </span>
                    <div>
                      <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                        Express Air Delivery
                      </p>
                      <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-0.5">
                        {state.settings.deliveryTimelineText} · BlueDart / Delhivery Air
                      </p>
                    </div>
                  </div>
                  <span style={{ color: 'var(--color-heading)' }} className="text-[12px] font-semibold shrink-0">
                    {standardShippingCost === 0 ? 'Complimentary' : formatINR(standardShippingCost)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryTier('priority')}
                  style={{
                    borderColor:
                      deliveryTier === 'priority' ? 'var(--color-primary)' : 'var(--color-border)',
                    backgroundColor:
                      deliveryTier === 'priority' ? 'var(--color-surface-alt)' : 'transparent',
                    borderRadius: 'var(--radius-card)',
                  }}
                  className="w-full p-4 border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span
                      style={{
                        borderColor: 'var(--color-primary)',
                        backgroundColor:
                          deliveryTier === 'priority' ? 'var(--color-primary)' : 'transparent',
                      }}
                      className="mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                    >
                      {deliveryTier === 'priority' && (
                        <span
                          style={{ backgroundColor: 'var(--color-background)' }}
                          className="w-1.5 h-1.5 rounded-full"
                        />
                      )}
                    </span>
                    <div>
                      <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                        Priority Next-Day Air Courier
                      </p>
                      <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-0.5">
                        1–2 business days across Mumbai, Delhi NCR, Bengaluru, Hyderabad &amp; metros
                      </p>
                    </div>
                  </div>
                  <span style={{ color: 'var(--color-heading)' }} className="text-[12px] font-semibold shrink-0">
                    {formatINR(priorityShippingCost)}
                  </span>
                </button>
              </div>

              <label
                style={{
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="flex items-center justify-between gap-3 p-3.5 border cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    {...register('giftPackaging')}
                    className="w-4 h-4 accent-current"
                  />
                  <Gift style={{ color: 'var(--color-accent)' }} className="w-4 h-4 shrink-0" />
                  <div>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[12px] font-medium">
                      Complimentary Atelier Linen Packaging
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
                      Folded in reusable monochrome garment cotton with price tags omitted
                    </p>
                  </div>
                </div>
                <span style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.16em] uppercase">
                  FREE
                </span>
              </label>
            </section>

            {/* 04. PAYMENT METHOD (Synced with Admin Payment Settings) */}
            <section className="sf-surface p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[10px] font-semibold tracking-[0.24em] uppercase"
                  >
                    STEP 04
                  </p>
                  <h2
                    style={{ color: 'var(--color-heading)' }}
                    className="font-editorial text-2xl sm:text-3xl font-light mt-1"
                  >
                    Payment Method
                  </h2>
                </div>
                <span
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[10px] tracking-[0.16em] uppercase"
                >
                  {gateways.mode} Gateway Mode
                </span>
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {availableMethods.includes('upi') && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('upi');
                      setPaymentError(null);
                    }}
                    style={{
                      borderColor:
                        paymentMethod === 'upi' ? 'var(--color-primary)' : 'var(--color-border)',
                      backgroundColor:
                        paymentMethod === 'upi' ? 'var(--color-surface-alt)' : 'transparent',
                      color: 'var(--color-heading)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="p-3 border flex flex-col items-center justify-center gap-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" strokeWidth={1.5} />
                    <span>UPI</span>
                  </button>
                )}

                {availableMethods.includes('card') && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('card');
                      setPaymentError(null);
                    }}
                    style={{
                      borderColor:
                        paymentMethod === 'card' ? 'var(--color-primary)' : 'var(--color-border)',
                      backgroundColor:
                        paymentMethod === 'card' ? 'var(--color-surface-alt)' : 'transparent',
                      color: 'var(--color-heading)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="p-3 border flex flex-col items-center justify-center gap-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" strokeWidth={1.5} />
                    <span>Card</span>
                  </button>
                )}

                {availableMethods.includes('netbanking') && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('netbanking');
                      setPaymentError(null);
                    }}
                    style={{
                      borderColor:
                        paymentMethod === 'netbanking'
                          ? 'var(--color-primary)'
                          : 'var(--color-border)',
                      backgroundColor:
                        paymentMethod === 'netbanking' ? 'var(--color-surface-alt)' : 'transparent',
                      color: 'var(--color-heading)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="p-3 border flex flex-col items-center justify-center gap-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <Building2 className="w-4 h-4" strokeWidth={1.5} />
                    <span>NetBanking</span>
                  </button>
                )}

                {availableMethods.includes('cod') && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('cod');
                      setPaymentError(null);
                    }}
                    style={{
                      borderColor:
                        paymentMethod === 'cod' ? 'var(--color-primary)' : 'var(--color-border)',
                      backgroundColor:
                        paymentMethod === 'cod' ? 'var(--color-surface-alt)' : 'transparent',
                      color: 'var(--color-heading)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="p-3 border flex flex-col items-center justify-center gap-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <Banknote className="w-4 h-4" strokeWidth={1.5} />
                    <span>COD</span>
                  </button>
                )}
              </div>

              {/* Payment Method Details Panel */}
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="p-4 sm:p-5 border space-y-3.5"
              >
                {paymentMethod === 'upi' && (
                  <>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[12px] font-medium">
                      Pay instantly via Google Pay, PhonePe, Paytm, or BHIM UPI
                    </p>
                    <div>
                      <label
                        style={{ color: 'var(--color-text-muted)' }}
                        className="block text-[10px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                      >
                        UPI ID (Optional for Quick Intent)
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okhdfcbank"
                        className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                      />
                    </div>
                  </>
                )}

                {paymentMethod === 'card' && (
                  <>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[12px] font-medium">
                      Visa, Mastercard, American Express &amp; RuPay
                    </p>
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="Name on Card"
                        className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                        placeholder="4532 8821 0041 9210"
                        className="sf-input w-full px-3.5 py-2.5 text-[13px] font-mono"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                          placeholder="MM/YY"
                          className="sf-input w-full px-3.5 py-2.5 text-[13px] font-mono"
                        />
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="CVV"
                          className="sf-input w-full px-3.5 py-2.5 text-[13px] font-mono"
                        />
                      </div>
                    </div>
                  </>
                )}

                {paymentMethod === 'netbanking' && (
                  <>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[12px] font-medium">
                      Select your Indian bank for direct transfer
                    </p>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    >
                      {INDIAN_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {paymentMethod === 'cod' && (
                  <div>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[12px] font-medium">
                      Pay in cash or UPI upon doorstep delivery
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-1">
                      {codAllowed
                        ? 'Eligible for your current order total (orders up to ₹25,000).'
                        : 'Your order exceeds ₹25,000 — please choose UPI, Card, or NetBanking.'}
                    </p>
                  </div>
                )}

                <p style={{ color: 'var(--color-text-muted)' }} className="text-[10px]">
                  Demo storefront checkout — orders save locally to your ENCRIPTED Admin Panel
                  without processing real financial charges.
                </p>
              </div>

              {paymentError && <p className="text-[12px] text-[#8A2C2C]">{paymentError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="sf-btn-primary w-full py-4 px-6 text-[11px] font-semibold tracking-[0.24em] uppercase flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {isSubmitting
                    ? 'Confirming Your Order...'
                    : `Place Order — ${formatINR(grandTotal)}`}
                </span>
                {!isSubmitting && <ArrowRight className="w-4 h-4" strokeWidth={1.6} />}
              </button>
            </section>
          </form>

          {/* RIGHT COLUMN: Sticky Order Summary (Desktop) */}
          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            <div className="sf-surface p-7">
              <div
                style={{ borderBottomColor: 'var(--color-border)' }}
                className="flex items-baseline justify-between pb-4 mb-5 border-b"
              >
                <h2
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[11px] font-semibold tracking-[0.24em] uppercase"
                >
                  ORDER SUMMARY ({cartCount})
                </h2>
                <button
                  type="button"
                  onClick={openCart}
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[10px] tracking-[0.16em] uppercase underline hover:opacity-100 cursor-pointer"
                >
                  Edit Bag
                </button>
              </div>

              {renderOrderSummaryContent()}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
