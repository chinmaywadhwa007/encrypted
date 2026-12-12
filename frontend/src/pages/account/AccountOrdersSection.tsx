import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  MapPin,
  Package,
  Search,
  Truck,
  X,
} from 'lucide-react';
import type { Order, OrderFulfillmentStatus } from '../../admin/types/admin';
import { formatINR } from '../../utils/format';

interface AccountOrdersSectionProps {
  orders: Order[];
  customerEmail: string;
}

type OrderFilter = 'All' | 'Active' | 'Delivered' | 'Cancelled';

const DELIVERY_STEPS: OrderFulfillmentStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

export const AccountOrdersSection: React.FC<AccountOrdersSectionProps> = ({
  orders,
  customerEmail,
}) => {
  const [filter, setFilter] = useState<OrderFilter>('All');
  const [query, setQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (filter === 'Active') {
        if (order.fulfillmentStatus === 'Delivered' || order.fulfillmentStatus === 'Cancelled') {
          return false;
        }
      } else if (filter === 'Delivered' && order.fulfillmentStatus !== 'Delivered') {
        return false;
      } else if (filter === 'Cancelled' && order.fulfillmentStatus !== 'Cancelled') {
        return false;
      }

      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const matchesId = order.id.toLowerCase().includes(q);
        const matchesItem = order.items.some((i) => i.name.toLowerCase().includes(q));
        const matchesTracking = (order.trackingNumber ?? '').toLowerCase().includes(q);
        return matchesId || matchesItem || matchesTracking;
      }
      return true;
    });
  }, [orders, filter, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div style={{ borderBottomColor: 'var(--color-border)' }} className="pb-5 border-b">
        <p
          style={{ color: 'var(--color-accent)' }}
          className="text-[10px] font-medium tracking-[0.26em] uppercase"
        >
          ORDER ARCHIVE &amp; TRACKING
        </p>
        <h1
          style={{ color: 'var(--color-heading)' }}
          className="font-editorial text-3xl sm:text-4xl mt-1.5"
        >
          My Orders
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
          Orders placed under <strong>{customerEmail}</strong> — view payment records, delivery milestones, and courier tracking.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Active', 'Delivered', 'Cancelled'] as OrderFilter[]).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                style={{
                  backgroundColor: active ? 'var(--color-btn-bg)' : 'var(--color-surface)',
                  color: active ? 'var(--color-btn-text)' : 'var(--color-heading)',
                  borderColor: active ? 'var(--color-btn-bg)' : 'var(--color-border)',
                  borderRadius: 'var(--radius-button)',
                }}
                className="border px-3.5 py-2 text-[10.5px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search
            style={{ color: 'var(--color-text-muted)' }}
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order # or garment..."
            className="sf-input w-full pl-9 pr-3 py-2 text-[12px]"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--radius-card)',
          }}
          className="border p-10 text-center space-y-3"
        >
          <Package
            style={{ color: 'var(--color-accent)' }}
            className="w-8 h-8 mx-auto"
            strokeWidth={1.3}
          />
          <h2 style={{ color: 'var(--color-heading)' }} className="font-editorial text-2xl">
            {orders.length === 0 ? 'No Orders Yet' : 'No Matching Orders'}
          </h2>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[12.5px] max-w-md mx-auto"
          >
            {orders.length === 0
              ? 'Once you complete an order at checkout, your receipts, courier tracking, and shipment status will appear here.'
              : 'Try clearing your search or selecting another order status filter.'}
          </p>
          {orders.length === 0 && (
            <Link
              to="/shop"
              className="sf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase mt-2"
            >
              <span>Shop Winter 2026</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                borderRadius: 'var(--radius-card)',
              }}
              className="border overflow-hidden"
            >
              {/* Top Meta Strip */}
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderBottomColor: 'var(--color-border)',
                }}
                className="px-5 py-3.5 border-b grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]"
              >
                <div>
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[9.5px] tracking-[0.2em] uppercase"
                  >
                    Order Number
                  </p>
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="font-semibold font-mono mt-0.5"
                  >
                    #{order.id}
                  </p>
                </div>
                <div>
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[9.5px] tracking-[0.2em] uppercase"
                  >
                    Date Placed
                  </p>
                  <p style={{ color: 'var(--color-heading)' }} className="mt-0.5">
                    {order.orderDate}
                  </p>
                </div>
                <div>
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[9.5px] tracking-[0.2em] uppercase"
                  >
                    Total Amount
                  </p>
                  <p style={{ color: 'var(--color-heading)' }} className="font-semibold mt-0.5">
                    {formatINR(order.total)}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[9.5px] tracking-[0.2em] uppercase"
                  >
                    Payment / Delivery
                  </p>
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[11px] font-medium tracking-[0.1em] uppercase mt-0.5"
                  >
                    {order.paymentStatus} · {order.fulfillmentStatus}
                  </p>
                </div>
              </div>

              {/* Products & Tracking Body */}
              <div className="p-5 space-y-4">
                <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}-${item.size}`}
                      style={{ borderColor: 'var(--color-border)' }}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-16 object-cover object-top shrink-0"
                        />
                        <div className="min-w-0">
                          <p
                            style={{ color: 'var(--color-heading)' }}
                            className="text-[13px] font-medium truncate"
                          >
                            {item.name}
                          </p>
                          <p
                            style={{ color: 'var(--color-text-muted)' }}
                            className="text-[11.5px] mt-0.5"
                          >
                            Size {item.size} · {item.colorName} · Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p
                        style={{ color: 'var(--color-heading)' }}
                        className="text-[13px] font-medium shrink-0"
                      >
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tracking & Action Footer */}
                <div
                  style={{ borderTopColor: 'var(--color-border)' }}
                  className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 text-[12px]">
                    <Truck
                      style={{ color: 'var(--color-accent)' }}
                      className="w-4 h-4 shrink-0"
                      strokeWidth={1.6}
                    />
                    <span style={{ color: 'var(--color-text-muted)' }}>
                      {order.courier && order.trackingNumber
                        ? `${order.courier} · Tracking ${order.trackingNumber}`
                        : 'Preparing courier dispatch from studio'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      to={`/track-order?id=${encodeURIComponent(order.id)}`}
                      className="sf-btn-outline px-4 py-2 text-[10px] font-medium tracking-[0.18em] uppercase"
                    >
                      Track Order
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="sf-btn-primary px-4 py-2 text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Order details for ${selectedOrder.id}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-[#111111]/55 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text)',
                borderColor: 'var(--color-border)',
                borderRadius: 'var(--radius-card)',
              }}
              className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto border p-6 sm:p-8 space-y-6"
            >
              <div
                style={{ borderBottomColor: 'var(--color-border)' }}
                className="flex items-start justify-between gap-4 pb-4 border-b"
              >
                <div>
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[10px] tracking-[0.22em] uppercase"
                  >
                    ORDER SUMMARY
                  </p>
                  <h2
                    style={{ color: 'var(--color-heading)' }}
                    className="font-editorial text-2xl sm:text-3xl mt-0.5"
                  >
                    #{selectedOrder.id}
                  </h2>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-0.5">
                    Placed {selectedOrder.orderDate} · {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close order details"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-heading)' }}
                  className="p-1.5 border hover:opacity-65 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Delivery Timeline */}
              {selectedOrder.fulfillmentStatus !== 'Cancelled' &&
                selectedOrder.fulfillmentStatus !== 'Returned' && (
                <div className="space-y-3">
                  <p
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                  >
                    Delivery Progress
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {DELIVERY_STEPS.map((step, idx) => {
                      const activeIdx = DELIVERY_STEPS.indexOf(selectedOrder.fulfillmentStatus);
                      const completed = idx <= activeIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            style={{
                              backgroundColor: completed
                                ? 'var(--color-primary)'
                                : 'var(--color-border)',
                            }}
                            className="h-[3px] w-full"
                          />
                          <div className="flex items-center gap-1 text-[10px] uppercase tracking-[0.1em]">
                            {completed && (
                              <Check className="w-3 h-3 shrink-0" style={{ color: 'var(--color-primary)' }} />
                            )}
                            <span
                              style={{
                                color: completed
                                  ? 'var(--color-heading)'
                                  : 'var(--color-text-muted)',
                              }}
                              className="truncate"
                            >
                              {step}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Items */}
              <div className="space-y-3">
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                >
                  Pieces Ordered
                </p>
                <div
                  style={{ borderColor: 'var(--color-border)' }}
                  className="border divide-y"
                >
                  {selectedOrder.items.map((item) => (
                    <div
                      key={`modal-${item.productId}-${item.size}`}
                      style={{ borderColor: 'var(--color-border)' }}
                      className="p-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-16 object-cover object-top shrink-0"
                        />
                        <div>
                          <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                            {item.name}
                          </p>
                          <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
                            SKU {item.sku} · Size {item.size} · {item.colorName} · Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-semibold">
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping & Cost Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  style={{
                    backgroundColor: 'var(--color-surface-alt)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="border p-4 text-[12px] space-y-1.5"
                >
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[10px] font-semibold tracking-[0.2em] uppercase flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Delivery Destination</span>
                  </p>
                  <p style={{ color: 'var(--color-heading)' }} className="font-medium">
                    {selectedOrder.customerName}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }}>{selectedOrder.shippingAddress}</p>
                  <p style={{ color: 'var(--color-text-muted)' }}>{selectedOrder.customerPhone}</p>
                  {selectedOrder.trackingNumber && (
                    <p style={{ color: 'var(--color-heading)' }} className="pt-1 font-mono text-[11px]">
                      {selectedOrder.courier}: {selectedOrder.trackingNumber}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--color-surface-alt)',
                    borderColor: 'var(--color-border)',
                  }}
                  className="border p-4 text-[12px] space-y-2"
                >
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-muted)' }}>Subtotal</span>
                    <span>{formatINR(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-muted)' }}>Shipping</span>
                    <span>
                      {selectedOrder.shipping === 0
                        ? 'Complimentary'
                        : formatINR(selectedOrder.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-muted)' }}>GST Tax</span>
                    <span>{formatINR(selectedOrder.tax)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-muted)' }}>Discount</span>
                      <span>-{formatINR(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div
                    style={{ borderTopColor: 'var(--color-border)', color: 'var(--color-heading)' }}
                    className="pt-2 border-t flex justify-between text-[14px] font-semibold"
                  >
                    <span>Total Paid</span>
                    <span>{formatINR(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <Link
                  to={`/track-order?id=${encodeURIComponent(selectedOrder.id)}`}
                  onClick={() => setSelectedOrder(null)}
                  className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Live Tracking</span>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
