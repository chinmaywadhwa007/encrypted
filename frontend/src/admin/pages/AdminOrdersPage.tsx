import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Eye,
  MapPin,
  Package,
  Search,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from '../components/AdminUI';
import { maskEmail, maskPhone } from '../utils/permissions';
import { formatINR } from '../../utils/format';
import type { Order, OrderFulfillmentStatus } from '../types/admin';

const STATUS_TABS: ('All' | OrderFulfillmentStatus)[] = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

const FULFILLMENT_OPTIONS: OrderFulfillmentStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

const COURIER_SUGGESTIONS = [
  'BlueDart Air Express',
  'Delhivery Priority',
  'DHL Express India',
  'ENCRIPTED White-Glove Courier',
];

export const AdminOrdersPage: React.FC = () => {
  const { state, updateOrderFulfillment } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [statusFilter, setStatusFilter] = useState<'All' | OrderFulfillmentStatus>('All');
  const [query, setQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Drawer editable fulfillment state
  const [draftStatus, setDraftStatus] = useState<OrderFulfillmentStatus>('Confirmed');
  const [draftCourier, setDraftCourier] = useState('');
  const [draftTracking, setDraftTracking] = useState('');

  const allowPii = can('customers:pii');

  const selectedOrder: Order | null = useMemo(
    () => state.orders.find((o) => o.id === selectedOrderId) ?? null,
    [state.orders, selectedOrderId],
  );

  const openOrder = (order: Order) => {
    setSelectedOrderId(order.id);
    setDraftStatus(order.fulfillmentStatus);
    setDraftCourier(order.courier ?? '');
    setDraftTracking(order.trackingNumber ?? '');
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: state.orders.length };
    for (const s of FULFILLMENT_OPTIONS) {
      counts[s] = state.orders.filter((o) => o.fulfillmentStatus === s).length;
    }
    return counts;
  }, [state.orders]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((order) => {
      if (statusFilter !== 'All' && order.fulfillmentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        (order.trackingNumber ?? '').toLowerCase().includes(q)
      );
    });
  }, [state.orders, statusFilter, query]);

  const summary = useMemo(() => {
    const totalRevenue = state.orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((acc, o) => acc + o.total, 0);
    const awaitingDispatch = state.orders.filter((o) =>
      ['Pending', 'Confirmed', 'Processing'].includes(o.fulfillmentStatus),
    ).length;
    const inTransit = state.orders.filter((o) => o.fulfillmentStatus === 'Shipped').length;
    const delivered = state.orders.filter((o) => o.fulfillmentStatus === 'Delivered').length;
    return { totalRevenue, awaitingDispatch, inTransit, delivered };
  }, [state.orders]);

  if (!can('orders:manage')) {
    return <AccessDeniedPanel requiredRole="Admin or Inventory Manager" />;
  }

  const handleSaveFulfillment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    updateOrderFulfillment(
      selectedOrder.id,
      draftStatus,
      draftCourier.trim() || undefined,
      draftTracking.trim() || undefined,
      currentUser?.name,
    );
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Orders & Fulfillment"
        description="Track live storefront purchases, verify payment status, and dispatch courier tracking directly synced to the customer Track Order page."
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            SETTLED ORDER VALUE
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">
            {formatINR(summary.totalRevenue)}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">{state.orders.length} total orders</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            AWAITING DISPATCH
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">
            {summary.awaitingDispatch}
          </p>
          <p className="text-[11px] text-[#A99B89] mt-1">Pending · Confirmed · Processing</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            IN TRANSIT
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">
            {summary.inTransit}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">Active courier waybills</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            DELIVERED
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">
            {summary.delivered}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">Completed client deliveries</p>
        </AdminCard>
      </div>

      {/* Filters & Search */}
      <AdminCard className="p-4 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                      : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919] hover:text-[#191919]'
                  }`}
                >
                  {tab}
                  <span className={`ml-1.5 text-[10px] ${active ? 'text-[#A99B89]' : 'text-[#85817A]'}`}>
                    ({statusCounts[tab] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order ID, client, AWB..."
              className="w-full pl-9 pr-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919] placeholder:text-[#85817A] focus:outline-none focus:border-[#191919]"
            />
          </div>
        </div>
      </AdminCard>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          title="No Matching Orders"
          description="Try clearing the search query or switching fulfillment status tabs."
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E6E1] bg-[#FAF9F6] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                  <th className="py-3.5 px-5">Order ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Order Date</th>
                  <th className="py-3.5 px-4">Pieces</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Fulfillment</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1] text-[13px]">
                {filteredOrders.map((order) => {
                  const pieceCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <tr
                      key={order.id}
                      onClick={() => openOrder(order)}
                      className="hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                    >
                      <td className="py-4 px-5 font-mono text-[12px] font-medium text-[#191919]">
                        #{order.id}
                        {order.trackingNumber && (
                          <p className="text-[10px] text-[#85817A] mt-0.5 font-sans">
                            {order.courier} · {order.trackingNumber}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-[#191919]">{order.customerName}</p>
                        <p className="text-[11px] text-[#85817A]">
                          {maskEmail(order.customerEmail, allowPii)}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-[#85817A] whitespace-nowrap">
                        {order.orderDate}
                      </td>
                      <td className="py-4 px-4 text-[#191919]">
                        {pieceCount} {pieceCount === 1 ? 'item' : 'items'}
                      </td>
                      <td className="py-4 px-4 font-medium text-[#191919] whitespace-nowrap">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={order.fulfillmentStatus} />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openOrder(order);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[11px] tracking-[0.14em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Manage</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}

      {/* Slide-Over Order Detail Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[70] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrderId(null)}
              className="absolute inset-0 bg-[#171717]/50 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="relative z-10 w-full max-w-xl bg-[#FFFFFF] border-l border-[#E8E6E1] h-full overflow-y-auto flex flex-col"
            >
              {/* Drawer Header */}
              <div className="sticky top-0 z-10 bg-[#FFFFFF] border-b border-[#E8E6E1] px-6 py-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A99B89]">
                    ORDER DOSSIER
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <h2 className="font-mono text-lg font-medium text-[#191919]">
                      #{selectedOrder.id}
                    </h2>
                    <StatusBadge status={selectedOrder.fulfillmentStatus} />
                    <StatusBadge status={selectedOrder.paymentStatus} />
                  </div>
                  <p className="text-[11px] text-[#85817A] mt-1">
                    Placed on {selectedOrder.orderDate} via {selectedOrder.paymentMethod}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  aria-label="Close order details"
                  className="p-2 border border-[#E8E6E1] text-[#85817A] hover:text-[#191919] hover:border-[#191919] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-6 flex-1">
                {/* Customer & Shipping */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-[#E8E6E1] bg-[#FAF9F6] p-4">
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A] mb-2">
                      <User className="w-3.5 h-3.5" />
                      <span>CLIENT DETAILS</span>
                    </div>
                    <p className="text-[13px] font-medium text-[#191919]">
                      {selectedOrder.customerName}
                    </p>
                    <p className="text-[12px] text-[#85817A] mt-1">
                      {maskEmail(selectedOrder.customerEmail, allowPii)}
                    </p>
                    <p className="text-[12px] text-[#85817A] mt-0.5">
                      {maskPhone(selectedOrder.customerPhone, allowPii)}
                    </p>
                  </div>
                  <div className="border border-[#E8E6E1] bg-[#FAF9F6] p-4">
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A] mb-2">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>SHIPPING ADDRESS</span>
                    </div>
                    <p className="text-[12px] text-[#191919] leading-relaxed">
                      {selectedOrder.shippingAddress}
                    </p>
                  </div>
                </div>

                {/* Line Items */}
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A] mb-3">
                    <Package className="w-3.5 h-3.5" />
                    <span>ORDERED PIECES ({selectedOrder.items.length})</span>
                  </div>
                  <div className="border border-[#E8E6E1] divide-y divide-[#E8E6E1]">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={`${item.sku}-${idx}`} className="p-3.5 flex items-center gap-3.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-16 object-cover bg-[#F5F4F0] border border-[#E8E6E1] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-[#191919] truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#85817A] mt-0.5">
                            {item.colorName} · Size {item.size} · Qty {item.quantity}
                          </p>
                          <p className="text-[10px] font-mono text-[#85817A] mt-0.5">
                            SKU: {item.sku}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[13px] font-medium text-[#191919]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </p>
                          {item.quantity > 1 && (
                            <p className="text-[10px] text-[#85817A]">
                              {formatINR(item.unitPrice)} ea
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Breakdown */}
                <div className="border border-[#E8E6E1] bg-[#FAF9F6] p-4 space-y-2 text-[12px]">
                  <div className="flex justify-between text-[#85817A]">
                    <span>Subtotal</span>
                    <span className="text-[#191919]">{formatINR(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#85817A]">
                    <span>Shipping</span>
                    <span className="text-[#191919]">
                      {selectedOrder.shipping === 0
                        ? 'Complimentary'
                        : formatINR(selectedOrder.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#85817A]">
                    <span>Estimated GST (Included)</span>
                    <span className="text-[#191919]">{formatINR(selectedOrder.tax)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-[#A99B89]">
                      <span>Promotional Discount</span>
                      <span>−{formatINR(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="pt-2.5 border-t border-[#E8E6E1] flex justify-between text-[14px] font-semibold text-[#191919]">
                    <span>Final Total</span>
                    <span>{formatINR(selectedOrder.total)}</span>
                  </div>
                </div>

                {/* Fulfillment & Tracking Form */}
                <form
                  onSubmit={handleSaveFulfillment}
                  className="border border-[#E8E6E1] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
                      <Truck className="w-3.5 h-3.5 text-[#A99B89]" />
                      <span>UPDATE FULFILLMENT & TRACKING</span>
                    </div>
                    <span className="text-[10px] text-[#85817A]">Syncs to /track-order</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Fulfillment Status
                    </label>
                    <select
                      value={draftStatus}
                      onChange={(e) => setDraftStatus(e.target.value as OrderFulfillmentStatus)}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    >
                      {FULFILLMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                        Courier Partner
                      </label>
                      <input
                        type="text"
                        list="courier-partners"
                        value={draftCourier}
                        onChange={(e) => setDraftCourier(e.target.value)}
                        placeholder="e.g. BlueDart Air Express"
                        className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                      />
                      <datalist id="courier-partners">
                        {COURIER_SUGGESTIONS.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                        Tracking Number (AWB)
                      </label>
                      <input
                        type="text"
                        value={draftTracking}
                        onChange={(e) => setDraftTracking(e.target.value)}
                        placeholder="e.g. BD99482710IN"
                        className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] font-mono text-[#191919] focus:outline-none focus:border-[#191919]"
                      />
                    </div>
                  </div>

                  {selectedOrder.notes && (
                    <div className="bg-[#FAF9F6] border border-[#E8E6E1] px-3.5 py-2.5 text-[12px] text-[#85817A]">
                      <span className="font-medium text-[#191919]">Client Note:</span>{' '}
                      {selectedOrder.notes}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#2F2F2F] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Fulfillment Update</span>
                  </button>
                </form>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
