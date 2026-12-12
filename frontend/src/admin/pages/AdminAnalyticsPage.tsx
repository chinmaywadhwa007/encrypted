import React, { useMemo, useState } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { AccessDeniedPanel, AdminCard, AdminPageHeader, StatusBadge } from '../components/AdminUI';
import { formatINR } from '../../utils/format';

type DateRange = '7D' | '30D' | '90D' | 'YTD';

const RANGE_MULTIPLIER: Record<DateRange, { factor: number; labels: string[]; values: number[] }> = {
  '7D': {
    factor: 0.28,
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [42000, 58000, 49500, 67200, 84000, 112000, 96400],
  },
  '30D': {
    factor: 1,
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
    values: [385000, 462000, 524000, 618000],
  },
  '90D': {
    factor: 2.8,
    labels: ['Oct', 'Nov', 'Dec'],
    values: [1420000, 1890000, 2340000],
  },
  YTD: {
    factor: 4.4,
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    values: [1950000, 1680000, 2410000, 3890000],
  },
};

export const AdminAnalyticsPage: React.FC = () => {
  const { state, notifyAdmin } = useCms();
  const { can } = useAdminAuth();
  const [range, setRange] = useState<DateRange>('30D');

  const series = RANGE_MULTIPLIER[range];

  const report = useMemo(() => {
    const liveRevenue = state.orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((acc, o) => acc + o.total, 0);
    const periodRevenue = Math.round(
      series.values.reduce((acc, v) => acc + v, 0) + liveRevenue,
    );
    const periodOrders = Math.max(
      state.orders.length,
      Math.round(142 * series.factor) + state.orders.length,
    );
    const aov = Math.round(periodRevenue / Math.max(1, periodOrders));

    const totalStockUnits = state.products.reduce(
      (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stock, 0),
      0,
    );
    const retailInventoryValue = state.products.reduce(
      (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stock * p.price, 0),
      0,
    );
    const costInventoryValue = state.products.reduce(
      (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stock * p.costPrice, 0),
      0,
    );

    const categoryBreakdown = [
      { label: 'Men', share: 39, revenue: Math.round(periodRevenue * 0.39) },
      { label: 'Women', share: 42, revenue: Math.round(periodRevenue * 0.42) },
      { label: 'Kids', share: 10, revenue: Math.round(periodRevenue * 0.1) },
      { label: 'Accessories', share: 9, revenue: Math.round(periodRevenue * 0.09) },
    ];

    const productPerformance = state.products
      .map((p) => {
        const stock = p.variants.reduce((s, v) => s + v.stock, 0);
        const marginPct = p.price > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : 0;
        const estUnitsSold = Math.max(4, Math.round((p.reviewCount / 3) * series.factor));
        const estRevenue = estUnitsSold * p.price;
        return {
          ...p,
          stock,
          marginPct,
          estUnitsSold,
          estRevenue,
        };
      })
      .sort((a, b) => b.estRevenue - a.estRevenue);

    return {
      periodRevenue,
      periodOrders,
      aov,
      totalStockUnits,
      retailInventoryValue,
      costInventoryValue,
      categoryBreakdown,
      productPerformance,
    };
  }, [state.orders, state.products, series]);

  if (!can('analytics:view')) {
    return <AccessDeniedPanel requiredRole="Admin or Inventory Manager" />;
  }

  const exportCsv = () => {
    const header = ['SKU', 'Product', 'Department', 'Status', 'Stock Units', 'Price INR', 'Margin %', 'Est Units Sold', 'Est Revenue INR'];
    const rows = report.productPerformance.map((p) => [
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      p.department,
      p.status,
      String(p.stock),
      String(p.price),
      `${p.marginPct}%`,
      String(p.estUnitsSold),
      String(p.estRevenue),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `encripted-analytics-${range.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notifyAdmin(`Exported ${range} analytics report (CSV)`);
  };

  const maxVal = Math.max(...series.values, 1);

  return (
    <div>
      <AdminPageHeader
        eyebrow="BUSINESS INTELLIGENCE"
        title="Analytics & Reports"
        description="Monitor revenue trajectory, category performance, margin health, and live inventory valuation across ENCRIPTED India."
        actions={
          <>
            <div className="inline-flex border border-[#E8E6E1] bg-[#FFFFFF]">
              {(['7D', '30D', '90D', 'YTD'] as DateRange[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3.5 py-2 text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer transition-colors ${
                    range === r
                      ? 'bg-[#191919] text-[#F5F4F0]'
                      : 'text-[#85817A] hover:text-[#191919]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#333333] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </>
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            GROSS REVENUE ({range})
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">
            {formatINR(report.periodRevenue)}
          </p>
          <p className="inline-flex items-center gap-1 text-[11px] text-[#A99B89] mt-1">
            <TrendingUp className="w-3 h-3" />
            <span>+14.8% vs prior period</span>
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            ORDERS VOLUME
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">{report.periodOrders}</p>
          <p className="text-[11px] text-[#85817A] mt-1">Avg Order Value: {formatINR(report.aov)}</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            INVENTORY RETAIL VALUE
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">
            {formatINR(report.retailInventoryValue)}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">
            {report.totalStockUnits} live variant units
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            INVENTORY COST BASIS
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">
            {formatINR(report.costInventoryValue)}
          </p>
          <p className="text-[11px] text-[#A99B89] mt-1">
            Est. Gross Margin:{' '}
            {report.retailInventoryValue > 0
              ? Math.round(
                  ((report.retailInventoryValue - report.costInventoryValue) /
                    report.retailInventoryValue) *
                    100,
                )
              : 0}
            %
          </p>
        </AdminCard>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Revenue Bar Chart */}
        <AdminCard className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
                REVENUE TRAJECTORY
              </p>
              <h2 className="font-editorial text-2xl text-[#191919] mt-1">
                Sales Distribution ({range})
              </h2>
            </div>
            <span className="text-[11px] text-[#85817A]">INR (₹)</span>
          </div>

          <div className="h-56 flex items-end gap-4 pt-4 border-b border-[#E8E6E1]">
            {series.values.map((val, idx) => {
              const heightPct = Math.max(12, Math.round((val / maxVal) * 100));
              return (
                <div key={series.labels[idx]} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-mono text-[#85817A]">
                    ₹{Math.round(val / 1000)}k
                  </span>
                  <div className="w-full max-w-[54px] bg-[#F5F4F0] flex-1 flex items-end">
                    <div
                      className="w-full bg-[#191919] hover:bg-[#A99B89] transition-colors"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 pt-2.5">
            {series.labels.map((lbl) => (
              <div
                key={lbl}
                className="flex-1 text-center text-[11px] tracking-[0.12em] uppercase text-[#85817A]"
              >
                {lbl}
              </div>
            ))}
          </div>
        </AdminCard>

        {/* Category Performance */}
        <AdminCard className="p-6">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            DEPARTMENT MIX
          </p>
          <h2 className="font-editorial text-2xl text-[#191919] mt-1 mb-6">
            Sales by Category
          </h2>
          <div className="space-y-5">
            {report.categoryBreakdown.map((cat) => (
              <div key={cat.label}>
                <div className="flex items-center justify-between text-[12px] mb-1.5">
                  <span className="font-medium text-[#191919]">{cat.label}</span>
                  <span className="text-[#85817A]">
                    {formatINR(cat.revenue)} ({cat.share}%)
                  </span>
                </div>
                <div className="h-2 bg-[#F5F4F0] w-full overflow-hidden">
                  <div className="h-full bg-[#191919]" style={{ width: `${cat.share}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-5 border-t border-[#E8E6E1]">
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A] mb-3">
              CLIENT ACQUISITION
            </p>
            <div className="flex items-baseline justify-between">
              <span className="font-editorial text-2xl text-[#191919]">
                +{Math.round(84 * series.factor)}
              </span>
              <span className="text-[11px] text-[#A99B89]">New accounts ({range})</span>
            </div>
            <p className="text-[11px] text-[#85817A] mt-1">
              {state.subscribers.filter((s) => s.status === 'Subscribed').length} active newsletter
              subscribers
            </p>
          </div>
        </AdminCard>
      </div>

      {/* Product Performance Table */}
      <AdminCard className="overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8E6E1] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
              MERCHANDISE PERFORMANCE
            </p>
            <h2 className="font-editorial text-xl text-[#191919] mt-0.5">
              Product Revenue & Margin Report
            </h2>
          </div>
          <span className="text-[11px] text-[#85817A]">{report.productPerformance.length} SKUs</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8E6E1] bg-[#FAF9F6] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                <th className="py-3 px-5">Product</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Margin</th>
                <th className="py-3 px-4">Est. Units ({range})</th>
                <th className="py-3 px-5 text-right">Est. Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E6E1] text-[13px]">
              {report.productPerformance.slice(0, 10).map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-9 h-11 object-cover bg-[#F5F4F0] border border-[#E8E6E1]"
                      />
                      <div>
                        <p className="font-medium text-[#191919]">{item.name}</p>
                        <p className="text-[11px] text-[#85817A] capitalize">{item.department}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#85817A]">{item.sku}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="py-3.5 px-4 text-[#191919]">{item.stock}</td>
                  <td className="py-3.5 px-4 text-[#A99B89] font-medium">{item.marginPct}%</td>
                  <td className="py-3.5 px-4 text-[#191919]">{item.estUnitsSold}</td>
                  <td className="py-3.5 px-5 text-right font-medium text-[#191919]">
                    {formatINR(item.estRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
};
