import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Eye,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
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
import type { Customer } from '../types/admin';

export const AdminCustomersPage: React.FC = () => {
  const { state } = useCms();
  const { can } = useAdminAuth();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Customer['status']>('All');
  const [sortBy, setSortBy] = useState<'spent' | 'orders' | 'recent'>('spent');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const allowPii = can('customers:pii');

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.customers.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        (allowPii && c.email.toLowerCase().includes(q)) ||
        c.id.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'spent') return b.totalSpent - a.totalSpent;
      if (sortBy === 'orders') return b.totalOrders - a.totalOrders;
      return b.registeredAt.localeCompare(a.registeredAt);
    });
  }, [state.customers, statusFilter, query, sortBy, allowPii]);

  const metrics = useMemo(() => {
    const total = state.customers.length;
    const vips = state.customers.filter((c) => c.status === 'VIP').length;
    const repeat = state.customers.filter((c) => c.totalOrders >= 2).length;
    const avgLtv =
      total > 0
        ? Math.round(state.customers.reduce((acc, c) => acc + c.totalSpent, 0) / total)
        : 0;
    return { total, vips, repeat, avgLtv };
  }, [state.customers]);

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return state.orders.filter(
      (o) =>
        o.customerId === selectedCustomer.id ||
        o.customerEmail.toLowerCase() === selectedCustomer.email.toLowerCase(),
    );
  }, [selectedCustomer, state.orders]);

  if (!can('customers:view')) {
    return <AccessDeniedPanel requiredRole="Admin or Inventory Manager" />;
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Clientele Directory"
        description="View registered ENCRIPTED clientele, lifetime spending, VIP tier segmentation, and individual order archives."
        actions={
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] tracking-[0.14em] uppercase ${
              allowPii
                ? 'bg-[#FFFFFF] border-[#E8E6E1] text-[#191919]'
                : 'bg-[#F7F4EC] border-[#A99B89] text-[#7A6A53]'
            }`}
          >
            {allowPii ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-[#A99B89]" />
                <span>Full PII Authorized</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>PII Masked by Role</span>
              </>
            )}
          </div>
        }
      />

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            TOTAL CLIENTELE
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">{metrics.total}</p>
          <p className="text-[11px] text-[#85817A] mt-1">Registered profiles</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            ATELIER VIP TIER
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">{metrics.vips}</p>
          <p className="text-[11px] text-[#A99B89] mt-1">High-value collectors</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            REPEAT BUYERS
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">
            {metrics.repeat}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">2+ seasonal purchases</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            AVERAGE LTV
          </p>
          <p className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-2">
            {formatINR(metrics.avgLtv)}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">Lifetime spend per client</p>
        </AdminCard>
      </div>

      {/* Controls */}
      <AdminCard className="p-4 mb-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'VIP', 'Active', 'Inactive'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                    : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919] hover:text-[#191919]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'spent' | 'orders' | 'recent')}
              className="px-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919] focus:outline-none focus:border-[#191919]"
            >
              <option value="spent">Sort: Highest Spend</option>
              <option value="orders">Sort: Most Orders</option>
              <option value="recent">Sort: Most Recent</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, city..."
                className="w-full pl-9 pr-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919] placeholder:text-[#85817A] focus:outline-none focus:border-[#191919]"
              />
            </div>
          </div>
        </div>
      </AdminCard>

      {/* Customers Table */}
      {filteredCustomers.length === 0 ? (
        <EmptyState
          title="No Customers Found"
          description="Adjust your search filter or status selection to see client profiles."
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E6E1] bg-[#FAF9F6] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                  <th className="py-3.5 px-5">Client</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4">Orders</th>
                  <th className="py-3.5 px-4">Total Spent</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1] text-[13px]">
                {filteredCustomers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCustomer(c)}
                    className="hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-5">
                      <p className="font-medium text-[#191919]">{c.name}</p>
                      <p className="text-[10px] font-mono text-[#85817A] uppercase">{c.id}</p>
                    </td>
                    <td className="py-4 px-4 text-[#85817A]">{maskEmail(c.email, allowPii)}</td>
                    <td className="py-4 px-4 text-[#85817A] whitespace-nowrap">
                      {maskPhone(c.phone, allowPii)}
                    </td>
                    <td className="py-4 px-4 text-[#191919]">{c.city}</td>
                    <td className="py-4 px-4 text-[#85817A] whitespace-nowrap">{c.registeredAt}</td>
                    <td className="py-4 px-4 text-[#191919]">{c.totalOrders}</td>
                    <td className="py-4 px-4 font-medium text-[#191919] whitespace-nowrap">
                      {formatINR(c.totalSpent)}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCustomer(c);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[11px] tracking-[0.14em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}

      {/* Slide-Over Customer Profile Drawer */}
      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-[70] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCustomer(null)}
              className="absolute inset-0 bg-[#171717]/50 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="relative z-10 w-full max-w-lg bg-[#FFFFFF] border-l border-[#E8E6E1] h-full overflow-y-auto"
            >
              <div className="sticky top-0 z-10 bg-[#FFFFFF] border-b border-[#E8E6E1] px-6 py-5 flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A99B89]">
                    CLIENT PROFILE
                  </p>
                  <div className="flex items-center gap-2.5 mt-1">
                    <h2 className="font-editorial text-2xl text-[#191919]">
                      {selectedCustomer.name}
                    </h2>
                    <StatusBadge status={selectedCustomer.status} />
                  </div>
                  <p className="text-[11px] text-[#85817A] mt-0.5">
                    Member since {selectedCustomer.registeredAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="p-2 border border-[#E8E6E1] text-[#85817A] hover:text-[#191919] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Contact Details */}
                <div className="border border-[#E8E6E1] bg-[#FAF9F6] p-4 space-y-2.5 text-[12px]">
                  <div className="flex items-center gap-2.5 text-[#191919]">
                    <Mail className="w-3.5 h-3.5 text-[#85817A]" />
                    <span>{maskEmail(selectedCustomer.email, allowPii)}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[#191919]">
                    <Phone className="w-3.5 h-3.5 text-[#85817A]" />
                    <span>{maskPhone(selectedCustomer.phone, allowPii)}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[#191919]">
                    <MapPin className="w-3.5 h-3.5 text-[#85817A]" />
                    <span>{selectedCustomer.city}, India</span>
                  </div>
                </div>

                {/* Spending Summary */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="border border-[#E8E6E1] p-4">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                      TOTAL ORDERS
                    </p>
                    <p className="font-editorial text-2xl text-[#191919] mt-1">
                      {selectedCustomer.totalOrders}
                    </p>
                  </div>
                  <div className="border border-[#E8E6E1] p-4">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                      LIFETIME SPEND
                    </p>
                    <p className="font-editorial text-2xl text-[#191919] mt-1">
                      {formatINR(selectedCustomer.totalSpent)}
                    </p>
                  </div>
                </div>

                {/* Order History */}
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A] mb-3">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>ORDER ARCHIVE ({customerOrders.length})</span>
                  </div>

                  {customerOrders.length === 0 ? (
                    <div className="border border-[#E8E6E1] p-6 text-center text-[12px] text-[#85817A]">
                      No recent orders linked in this demo session.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {customerOrders.map((ord) => (
                        <div key={ord.id} className="border border-[#E8E6E1] p-4">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[12px] font-medium text-[#191919]">
                              #{ord.id}
                            </span>
                            <StatusBadge status={ord.fulfillmentStatus} />
                          </div>
                          <div className="flex items-center justify-between text-[12px] text-[#85817A] mt-2">
                            <span>
                              {ord.orderDate} · {ord.items.length}{' '}
                              {ord.items.length === 1 ? 'item' : 'items'}
                            </span>
                            <span className="font-medium text-[#191919]">
                              {formatINR(ord.total)}
                            </span>
                          </div>
                          <div className="mt-2.5 pt-2.5 border-t border-[#E8E6E1] text-[11px] text-[#85817A]">
                            {ord.items.map((i) => `${i.name} (${i.size})`).join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
