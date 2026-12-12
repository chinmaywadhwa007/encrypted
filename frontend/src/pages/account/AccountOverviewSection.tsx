import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CreditCard,
  Heart,
  MapPin,
  Monitor,
  Moon,
  Package,
  SlidersHorizontal,
  Sun,
  Truck,
  User,
} from 'lucide-react';
import type { Order } from '../../admin/types/admin';
import type {
  CustomerAccountProfile,
  CustomerAccountSettings,
  CustomerAddress,
  CustomerPaymentPreferences,
} from '../../types/account';
import { formatINR } from '../../utils/format';

interface AccountOverviewSectionProps {
  profile: CustomerAccountProfile;
  orders: Order[];
  addresses: CustomerAddress[];
  payments: CustomerPaymentPreferences;
  settings: CustomerAccountSettings;
  wishlistCount: number;
}

export const AccountOverviewSection: React.FC<AccountOverviewSectionProps> = ({
  profile,
  orders,
  addresses,
  payments,
  settings,
  wishlistCount,
}) => {
  const latestOrder = orders[0];
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  const appearanceLabel =
    settings.appearance === 'light'
      ? 'Light'
      : settings.appearance === 'dark'
        ? 'Dark'
        : 'Follow Store';

  const AppearanceIcon =
    settings.appearance === 'light'
      ? Sun
      : settings.appearance === 'dark'
        ? Moon
        : Monitor;

  const stats = [
    {
      label: 'Total Orders',
      value: String(orders.length),
      sub: latestOrder ? `Latest: #${latestOrder.id}` : 'No orders yet',
      to: '/account/orders',
      icon: Package,
    },
    {
      label: 'Saved Wishlist',
      value: String(wishlistCount),
      sub: wishlistCount === 1 ? '1 curated piece' : `${wishlistCount} curated pieces`,
      to: '/account/wishlist',
      icon: Heart,
    },
    {
      label: 'Address Book',
      value: String(addresses.length),
      sub: defaultAddress ? `${defaultAddress.city}, ${defaultAddress.country}` : 'Add delivery address',
      to: '/account/addresses',
      icon: MapPin,
    },
    {
      label: 'Browsing Theme',
      value: appearanceLabel,
      sub: 'Personal view preference',
      to: '/account/settings',
      icon: AppearanceIcon,
    },
  ];

  const paymentMethodLabels: Record<CustomerPaymentPreferences['preferredMethod'], string> = {
    upi: 'UPI / Instant Pay',
    cards: 'Credit & Debit Card',
    netbanking: 'NetBanking',
    cod: 'Cash on Delivery',
  };

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div
        style={{ borderBottomColor: 'var(--color-border)' }}
        className="pb-5 border-b flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p
            style={{ color: 'var(--color-accent)' }}
            className="text-[10px] font-medium tracking-[0.26em] uppercase"
          >
            PRIVATE CLIENT OVERVIEW
          </p>
          <h1
            style={{ color: 'var(--color-heading)' }}
            className="font-editorial text-3xl sm:text-4xl mt-1.5"
          >
            Welcome back, {profile.firstName}
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
            Manage your personal details, Winter 2026 orders, delivery addresses, and browsing preferences.
          </p>
        </div>
        <Link
          to="/shop"
          className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2"
        >
          <span>Explore Collection</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
        </Link>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                borderRadius: 'var(--radius-card)',
              }}
              className="border p-5 group transition-opacity hover:opacity-90 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[10px] font-medium tracking-[0.2em] uppercase"
                >
                  {item.label}
                </span>
                <Icon
                  style={{ color: 'var(--color-accent)' }}
                  className="w-4 h-4 shrink-0"
                  strokeWidth={1.55}
                />
              </div>
              <div>
                <p
                  style={{ color: 'var(--color-heading)' }}
                  className="font-editorial text-3xl leading-none"
                >
                  {item.value}
                </p>
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[11.5px] mt-2 truncate"
                >
                  {item.sub}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Order + Default Address Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latest Order Snapshot */}
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--radius-card)',
          }}
          className="lg:col-span-7 border p-6 flex flex-col justify-between gap-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p
                style={{ color: 'var(--color-accent)' }}
                className="text-[10px] tracking-[0.22em] uppercase"
              >
                RECENT ACTIVITY
              </p>
              <h2
                style={{ color: 'var(--color-heading)' }}
                className="font-editorial text-2xl mt-0.5"
              >
                Latest Order
              </h2>
            </div>
            <Link
              to="/account/orders"
              style={{ color: 'var(--color-heading)' }}
              className="text-[10.5px] font-medium tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-70"
            >
              View All Orders
            </Link>
          </div>

          {latestOrder ? (
            <div className="space-y-4">
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderColor: 'var(--color-border)',
                }}
                className="border p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[13px] font-semibold tracking-[0.06em]"
                  >
                    #{latestOrder.id}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] mt-0.5">
                    Placed on {latestOrder.orderDate} · {latestOrder.items.length}{' '}
                    {latestOrder.items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[14px] font-semibold"
                  >
                    {formatINR(latestOrder.total)}
                  </p>
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[10px] font-medium tracking-[0.18em] uppercase mt-0.5"
                  >
                    {latestOrder.fulfillmentStatus} · {latestOrder.paymentStatus}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {latestOrder.items.slice(0, 3).map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    style={{ borderColor: 'var(--color-border)' }}
                    className="flex items-center gap-3 border p-2.5 pr-4 shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-14 object-cover object-top shrink-0"
                    />
                    <div className="text-[11.5px]">
                      <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                        {item.name}
                      </p>
                      <p style={{ color: 'var(--color-text-muted)' }}>
                        Size {item.size} · {item.colorName} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/track-order?id=${encodeURIComponent(latestOrder.id)}`}
                  className="sf-btn-primary px-4 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2"
                >
                  <Truck className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Track Shipment</span>
                </Link>
                <Link
                  to="/account/orders"
                  className="sf-btn-outline px-4 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase"
                >
                  Order Details
                </Link>
              </div>
            </div>
          ) : (
            <div
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                borderColor: 'var(--color-border)',
              }}
              className="border p-6 text-center space-y-3"
            >
              <p style={{ color: 'var(--color-heading)' }} className="text-[13.5px] font-medium">
                You haven&apos;t placed an order under {profile.email} yet.
              </p>
              <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px]">
                Orders placed at checkout with this email will appear here automatically with live tracking.
              </p>
              <Link
                to="/shop"
                className="sf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase mt-1"
              >
                <span>Browse Winter 2026</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Profile & Default Delivery Card */}
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--radius-card)',
          }}
          className="lg:col-span-5 border p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] tracking-[0.22em] uppercase"
                >
                  DEFAULT SHIPPING ADDRESS
                </p>
                <Link
                  to="/account/addresses"
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[10px] font-medium tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-70"
                >
                  Manage
                </Link>
              </div>
              {defaultAddress ? (
                <div className="mt-3 text-[12.5px] leading-relaxed space-y-0.5">
                  <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                    {defaultAddress.fullName}{' '}
                    <span
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] tracking-[0.16em] uppercase ml-1"
                    >
                      ({defaultAddress.label})
                    </span>
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }}>
                    {defaultAddress.houseNumber}, {defaultAddress.street}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }}>
                    {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }}>
                    {defaultAddress.country} · {defaultAddress.phone}
                  </p>
                </div>
              ) : (
                <p style={{ color: 'var(--color-text-muted)' }} className="mt-3 text-[12.5px]">
                  No default delivery address saved yet.
                </p>
              )}
            </div>

            <div
              style={{ borderTopColor: 'var(--color-border)' }}
              className="pt-4 border-t space-y-2 text-[12.5px]"
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] tracking-[0.22em] uppercase"
                >
                  PAYMENT PREFERENCE
                </p>
                <Link
                  to="/account/payments"
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[10px] font-medium tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-70"
                >
                  Edit
                </Link>
              </div>
              <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                {paymentMethodLabels[payments.preferredMethod]}
              </p>
              <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px]">
                {payments.savedInstruments.length > 0
                  ? `${payments.savedInstruments.length} saved tokenized preference`
                  : 'Express checkout ready at payment step'}
              </p>
            </div>
          </div>

          <div
            style={{ borderTopColor: 'var(--color-border)' }}
            className="pt-4 border-t grid grid-cols-3 gap-2 text-center"
          >
            <Link
              to="/account/profile"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-heading)' }}
              className="border py-2.5 px-2 text-[10px] tracking-[0.14em] uppercase hover:opacity-70 inline-flex flex-col items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Profile</span>
            </Link>
            <Link
              to="/account/payments"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-heading)' }}
              className="border py-2.5 px-2 text-[10px] tracking-[0.14em] uppercase hover:opacity-70 inline-flex flex-col items-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Payments</span>
            </Link>
            <Link
              to="/account/settings"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-heading)' }}
              className="border py-2.5 px-2 text-[10px] tracking-[0.14em] uppercase hover:opacity-70 inline-flex flex-col items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Settings</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
