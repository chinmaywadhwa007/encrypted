import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { formatINR } from '../../utils/format';
import { AdminCard, AdminPageHeader, StatusBadge } from '../components/AdminUI';

const REVENUE_SERIES = [
  { label: 'Jul', revenue: 485000, orders: 34 },
  { label: 'Aug', revenue: 612000, orders: 42 },
  { label: 'Sep', revenue: 794000, orders: 56 },
  { label: 'Oct', revenue: 1120000, orders: 79 },
  { label: 'Nov', revenue: 1580000, orders: 108 },
  { label: 'Dec', revenue: 1845000, orders: 126 },
];

export const AdminDashboardPage: React.FC = () => {
  const { state, publishedProducts, hasUnpublishedHomepage } = useCms();

  const totalOrderRevenue = useMemo(
    () =>
      state.orders
        .filter((o) => o.paymentStatus === 'Paid')
        .reduce((sum, o) => sum + o.total, 0),
    [state.orders],
  );

  // Combine seasonal ledger with live mock orders
  const headlineRevenue = 6436000 + totalOrderRevenue;
  const headlineOrders = 445 + state.orders.length;

  const pendingOrders = useMemo(
    () =>
      state.orders.filter(
        (o) => o.fulfillmentStatus === 'Pending' || o.fulfillmentStatus === 'Processing',
      ).length,
    [state.orders],
  );

  const lowStockAlerts = useMemo(() => {
    const threshold = state.settings.lowStockThreshold;
    const rows: {
      productId: string;
      productName: string;
      sku: string;
      variant: string;
      stock: number;
      image: string;
    }[] = [];
    state.products.forEach((p) => {
      p.variants.forEach((v) => {
        if (v.stock <= threshold) {
          rows.push({
            productId: p.id,
            productName: p.name,
            sku: v.sku,
            variant: `${v.color.name} / ${v.size}`,
            stock: v.stock,
            image: p.image,
          });
        }
      });
    });
    return rows.sort((a, b) => a.stock - b.stock);
  }, [state.products, state.settings.lowStockThreshold]);

  const categorySales = useMemo(() => {
    const totals = [
      { name: 'Men', share: 44, amount: 2880000 },
      { name: 'Women', share: 34, amount: 2225000 },
      { name: 'Accessories', share: 13, amount: 851000 },
      { name: 'Kids', share: 9, amount: 589000 },
    ];
    return totals;
  }, []);

  const topProducts = useMemo(() => {
    return state.products.slice(0, 5).map((p, i) => ({
      product: p,
      unitsSold: [94, 82, 71, 64, 52][i] ?? 40,
      revenue: p.price * ([94, 82, 71, 64, 52][i] ?? 40),
    }));
  }, [state.products]);

  const maxRev = Math.max(...REVENUE_SERIES.map((d) => d.revenue));
  const maxOrd = Math.max(...REVENUE_SERIES.map((d) => d.orders));
  const maxTopRev = Math.max(...topProducts.map((t) => t.revenue), 1);

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatINR(headlineRevenue),
      delta: '+18.4% vs last season',
      icon: IndianRupee,
      to: '/admin/analytics',
    },
    {
      label: 'Total Orders',
      value: headlineOrders.toLocaleString('en-IN'),
      delta: '+12.1% this month',
      icon: ShoppingBag,
      to: '/admin/orders',
    },
    {
      label: 'Total Customers',
      value: (1280 + state.customers.length).toLocaleString('en-IN'),
      delta: `${state.customers.filter((c) => c.status === 'VIP').length} VIP profiles`,
      icon: Users,
      to: '/admin/customers',
    },
    {
      label: 'Total Products',
      value: `${state.products.length}`,
      delta: `${publishedProducts.length} published live`,
      icon: Package,
      to: '/admin/products',
    },
    {
      label: 'Pending Orders',
      value: `${pendingOrders}`,
      delta: 'Requires fulfillment action',
      icon: Clock,
      to: '/admin/orders',
    },
    {
      label: 'Low Stock Variants',
      value: `${lowStockAlerts.length}`,
      delta: `Threshold ≤ ${state.settings.lowStockThreshold} units`,
      icon: AlertTriangle,
      to: '/admin/inventory',
    },
  ];

  // Build SVG polyline points for Revenue Over Time
  const svgWidth = 520;
  const svgHeight = 180;
  const padX = 28;
  const padY = 20;
  const points = REVENUE_SERIES.map((d, i) => {
    const x = padX + (i / (REVENUE_SERIES.length - 1)) * (svgWidth - padX * 2);
    const y = svgHeight - padY - (d.revenue / maxRev) * (svgHeight - padY * 2);
    return { x, y, ...d };
  });
  const polylinePath = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x},${svgHeight - padY} ${points
    .map((p) => `L ${p.x},${p.y}`)
    .join(' ')} L ${points[points.length - 1].x},${svgHeight - padY} Z`;

  return (
    <div>
      <AdminPageHeader
        eyebrow="ENCRIPTED ADMIN — WINTER 2026"
        title="Executive Overview"
        description="Live commerce telemetry, editorial publishing status, and fulfillment operations across ENCRIPTED."
        actions={
          <>
            {hasUnpublishedHomepage && (
              <Link
                to="/admin/homepage"
                className="px-4 py-2.5 bg-[#EFECE5] border border-[#A99B89] text-[#191919] text-[10px] font-semibold tracking-[0.2em] uppercase"
              >
                Unpublished Homepage Draft
              </Link>
            )}
            <Link
              to="/admin/products/new"
              className="px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] transition-colors"
            >
              + Add Product
            </Link>
          </>
        }
      />

      {/* 6 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="group block">
              <AdminCard className="p-5 h-full hover:border-[#191919] transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                    {card.label}
                  </span>
                  <Icon className="w-4 h-4 text-[#A99B89]" strokeWidth={1.6} />
                </div>
                <p className="text-2xl font-semibold tracking-tight text-[#191919] mt-3">
                  {card.value}
                </p>
                <p className="text-[11px] text-[#85817A] mt-1.5 flex items-center justify-between">
                  <span>{card.delta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#191919]" />
                </p>
              </AdminCard>
            </Link>
          );
        })}
      </div>

      {/* 4 Analytics Charts */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Over Time */}
        <AdminCard className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                REVENUE OVER TIME (INR)
              </p>
              <h2 className="font-editorial text-2xl text-[#191919] mt-0.5">
                Winter Season Trajectory
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#191919] bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#A99B89]" />
              <span>+18.4%</span>
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight + 24}`} className="w-full min-w-[380px]">
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = svgHeight - padY - ratio * (svgHeight - padY * 2);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={svgWidth - padX}
                    y1={y}
                    y2={y}
                    stroke="#E8E6E1"
                    strokeDasharray="3 3"
                  />
                );
              })}
              <path d={areaPath} fill="#A99B89" fillOpacity="0.16" />
              <polyline
                fill="none"
                stroke="#191919"
                strokeWidth="2"
                points={polylinePath}
              />
              {points.map((pt) => (
                <g key={pt.label}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#191919" stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y={svgHeight + 8}
                    textAnchor="middle"
                    className="fill-[#85817A] text-[10px]"
                  >
                    {pt.label}
                  </text>
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className="fill-[#191919] text-[9px] font-medium"
                  >
                    ₹{(pt.revenue / 100000).toFixed(1)}L
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </AdminCard>

        {/* Orders Over Time */}
        <AdminCard className="lg:col-span-5 p-6">
          <div className="mb-5">
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
              ORDERS OVER TIME
            </p>
            <h2 className="font-editorial text-2xl text-[#191919] mt-0.5">
              Monthly Order Volume
            </h2>
          </div>

          <div className="h-[200px] flex items-end justify-between gap-3 pt-6">
            {REVENUE_SERIES.map((d) => {
              const heightPct = Math.round((d.orders / maxOrd) * 100);
              return (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-medium text-[#191919]">{d.orders}</span>
                  <div className="w-full bg-[#F5F4F0] flex-1 flex items-end border border-[#E8E6E1]">
                    <div
                      className="w-full bg-[#191919] hover:bg-[#A99B89] transition-colors"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#85817A]">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </AdminCard>

        {/* Sales by Category */}
        <AdminCard className="lg:col-span-5 p-6">
          <div className="mb-5">
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
              SALES BY CATEGORY
            </p>
            <h2 className="font-editorial text-2xl text-[#191919] mt-0.5">
              Department Share
            </h2>
          </div>
          <div className="space-y-4">
            {categorySales.map((cat, idx) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between text-[12px] mb-1.5">
                  <span className="font-medium text-[#191919]">{cat.name}</span>
                  <span className="text-[#85817A]">
                    {formatINR(cat.amount)} · <strong className="text-[#191919]">{cat.share}%</strong>
                  </span>
                </div>
                <div className="h-2 bg-[#F5F4F0] border border-[#E8E6E1]">
                  <div
                    className={idx === 0 ? 'h-full bg-[#191919]' : idx === 1 ? 'h-full bg-[#4A4844]' : 'h-full bg-[#A99B89]'}
                    style={{ width: `${cat.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        {/* Best-Selling Products */}
        <AdminCard className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                BEST-SELLING PRODUCTS
              </p>
              <h2 className="font-editorial text-2xl text-[#191919] mt-0.5">
                Top Winter Silhouettes
              </h2>
            </div>
            <Link
              to="/admin/products"
              className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919] hover:opacity-65"
            >
              Manage Catalog →
            </Link>
          </div>
          <div className="space-y-3.5">
            {topProducts.map((row) => (
              <div key={row.product.id} className="flex items-center gap-3.5">
                <img
                  src={row.product.image}
                  alt={row.product.name}
                  className="w-10 h-12 object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-medium text-[#191919] truncate">
                      {row.product.name}
                    </span>
                    <span className="font-semibold text-[#191919] shrink-0">
                      {formatINR(row.revenue)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-[#F5F4F0]">
                      <div
                        className="h-full bg-[#191919]"
                        style={{ width: `${Math.round((row.revenue / maxTopRev) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-[#85817A] shrink-0">
                      {row.unitsSold} units
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Operational Panels: Recent Orders + Low-Stock Alerts */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        <AdminCard className="xl:col-span-7 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8E6E1] flex items-center justify-between">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Recent Orders
            </h2>
            <Link
              to="/admin/orders"
              className="text-[10px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919]"
            >
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="bg-[#F5F4F0] border-b border-[#E8E6E1] text-[10px] tracking-[0.18em] uppercase text-[#85817A]">
                  <th className="py-3 px-5 font-medium">Order</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Total</th>
                  <th className="py-3 px-5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1]">
                {state.orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-[#F5F4F0]/60">
                    <td className="py-3 px-5 font-medium text-[#191919]">#{order.id}</td>
                    <td className="py-3 px-4 text-[#191919]">{order.customerName}</td>
                    <td className="py-3 px-4 font-medium text-[#191919]">
                      {formatINR(order.total)}
                    </td>
                    <td className="py-3 px-5">
                      <StatusBadge status={order.fulfillmentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <AdminCard className="xl:col-span-5 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8E6E1] flex items-center justify-between">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Low-Stock Alerts ({lowStockAlerts.length})
            </h2>
            <Link
              to="/admin/inventory"
              className="text-[10px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919]"
            >
              Restock →
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6E1] max-h-[300px] overflow-y-auto">
            {lowStockAlerts.slice(0, 6).map((row) => (
              <div key={row.sku} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={row.image}
                    alt={row.productName}
                    className="w-9 h-11 object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[#191919] truncate">
                      {row.productName}
                    </p>
                    <p className="text-[10px] text-[#85817A] truncate">
                      {row.variant} · {row.sku}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] font-semibold uppercase border shrink-0 ${
                    row.stock === 0
                      ? 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]'
                      : 'bg-[#F7F4EC] text-[#7A6A53] border-[#A99B89]'
                  }`}
                >
                  {row.stock === 0 ? 'Out of Stock' : `${row.stock} left`}
                </span>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Latest Customers & Recent Admin Activity */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <AdminCard className="lg:col-span-6">
          <div className="px-6 py-4 border-b border-[#E8E6E1] flex items-center justify-between">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Latest Customers
            </h2>
            <Link
              to="/admin/customers"
              className="text-[10px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919]"
            >
              Directory →
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6E1]">
            {state.customers.slice(0, 4).map((cust) => (
              <div key={cust.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-[#191919]">{cust.name}</p>
                  <p className="text-[11px] text-[#85817A]">
                    {cust.city} · {cust.totalOrders} orders
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[12px] font-semibold text-[#191919]">
                    {formatINR(cust.totalSpent)}
                  </p>
                  <StatusBadge status={cust.status} />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="lg:col-span-6">
          <div className="px-6 py-4 border-b border-[#E8E6E1]">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Recent Admin Activities
            </h2>
          </div>
          <div className="divide-y divide-[#E8E6E1]">
            {state.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="px-6 py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#191919]">
                    <strong className="font-semibold">{act.actor}</strong>{' '}
                    <span className="text-[#85817A]">{act.action}</span>{' '}
                    <span className="font-medium">{act.target}</span>
                  </p>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#A99B89] mt-0.5">
                    {act.role}
                  </p>
                </div>
                <span className="text-[11px] text-[#85817A] shrink-0">{act.timestamp}</span>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
};
