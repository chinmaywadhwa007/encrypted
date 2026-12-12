import React, { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Plus, Search } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { AccessDeniedPanel, AdminCard, AdminPageHeader } from '../components/AdminUI';

export const AdminInventoryPage: React.FC = () => {
  const { state, adjustVariantStock, updateSettings } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'low' | 'out'>('all');
  const [reasonNote, setReasonNote] = useState('Studio restock adjustment');

  const threshold = state.settings.lowStockThreshold;

  const variantRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.flatMap((p) =>
      p.variants
        .filter((v) => {
          const matchesQ =
            !q ||
            p.name.toLowerCase().includes(q) ||
            v.sku.toLowerCase().includes(q) ||
            v.color.name.toLowerCase().includes(q) ||
            v.size.toLowerCase().includes(q);
          const matchesMode =
            filterMode === 'all' ||
            (filterMode === 'low' && v.stock > 0 && v.stock <= threshold) ||
            (filterMode === 'out' && v.stock === 0);
          return matchesQ && matchesMode;
        })
        .map((v) => ({ product: p, variant: v })),
    );
  }, [state.products, query, filterMode, threshold]);

  if (!can('inventory:manage')) {
    return <AccessDeniedPanel requiredRole="Inventory Manager / Admin" />;
  }

  const outCount = state.products.reduce(
    (s, p) => s + p.variants.filter((v) => v.stock === 0).length,
    0,
  );
  const lowCount = state.products.reduce(
    (s, p) => s + p.variants.filter((v) => v.stock > 0 && v.stock <= threshold).length,
    0,
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Inventory & Stock Control"
        description="Track live stock by product, size, color, and SKU with low-stock threshold alerts and full adjustment audit logs."
        actions={
          <div className="flex items-center gap-2 bg-[#FFFFFF] border border-[#E8E6E1] px-3.5 py-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#A99B89]" />
            <span className="text-[10px] tracking-[0.16em] uppercase text-[#85817A]">
              Low-Stock Threshold:
            </span>
            <input
              type="number"
              min={1}
              max={50}
              value={threshold}
              onChange={(e) =>
                updateSettings(
                  { ...state.settings, lowStockThreshold: Math.max(1, Number(e.target.value) || 1) },
                  currentUser?.name,
                )
              }
              className="w-14 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-0.5 text-[12px] font-semibold text-center text-[#191919]"
            />
          </div>
        }
      />

      {/* Filter Bar */}
      <AdminCard className="p-4 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: 'All Variants' },
            { id: 'low' as const, label: `Low Stock (${lowCount})` },
            { id: 'out' as const, label: `Out of Stock (${outCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3.5 py-2 text-[10px] font-medium tracking-[0.16em] uppercase border transition-colors cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                  : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:text-[#191919]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={reasonNote}
            onChange={(e) => setReasonNote(e.target.value)}
            placeholder="Adjustment reason..."
            className="bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] w-52 focus:outline-none focus:border-[#191919]"
          />
          <div className="relative w-56">
            <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU or product..."
              className="w-full bg-[#F5F4F0] border border-[#E8E6E1] pl-8 pr-3 py-2 text-[12px] focus:outline-none focus:border-[#191919]"
            />
          </div>
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Stock Table */}
        <AdminCard className="xl:col-span-8 overflow-hidden">
          <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[#F5F4F0] border-b border-[#E8E6E1] text-[10px] tracking-[0.18em] uppercase text-[#85817A]">
                  <th className="py-3 px-4 font-medium">Product</th>
                  <th className="py-3 px-3 font-medium">Variant</th>
                  <th className="py-3 px-3 font-medium">SKU</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-4 text-right font-medium">Adjust Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1]">
                {variantRows.map(({ product, variant }) => {
                  const statusLabel =
                    variant.stock === 0
                      ? 'Out of Stock'
                      : variant.stock <= threshold
                        ? 'Low Stock'
                        : 'Healthy';
                  return (
                    <tr key={variant.id} className="hover:bg-[#F5F4F0]/50">
                      <td className="py-3 px-4 font-medium text-[#191919]">{product.name}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1.5 text-[#191919]">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20"
                            style={{ backgroundColor: variant.color.hex }}
                          />
                          {variant.color.name} · <strong>{variant.size}</strong>
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-[#85817A]">
                        {variant.sku}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] border ${
                            variant.stock === 0
                              ? 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]'
                              : variant.stock <= threshold
                                ? 'bg-[#F7F4EC] text-[#7A6A53] border-[#A99B89]'
                                : 'bg-[#F5F4F0] text-[#191919] border-[#E8E6E1]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              adjustVariantStock(
                                product.id,
                                variant.id,
                                variant.stock - 1,
                                reasonNote,
                                currentUser?.name,
                              )
                            }
                            className="w-7 h-7 border border-[#E8E6E1] bg-[#FFFFFF] hover:border-[#191919] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-9 text-center font-semibold text-[#191919]">
                            {variant.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              adjustVariantStock(
                                product.id,
                                variant.id,
                                variant.stock + 5,
                                reasonNote,
                                currentUser?.name,
                              )
                            }
                            title="Add +5 units"
                            className="px-2 h-7 border border-[#191919] bg-[#191919] text-[#F5F4F0] text-[10px] hover:bg-[#333333] inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />5
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminCard>

        {/* Movement History Ledger */}
        <AdminCard className="xl:col-span-4 overflow-hidden self-start">
          <div className="px-5 py-4 border-b border-[#E8E6E1]">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Inventory Movement History
            </h2>
          </div>
          <div className="divide-y divide-[#E8E6E1] max-h-[560px] overflow-y-auto">
            {state.inventoryHistory.map((m) => (
              <div key={m.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-medium text-[#191919] truncate">
                    {m.productName}
                  </p>
                  <span
                    className={`text-[11px] font-semibold shrink-0 ${
                      m.change >= 0 ? 'text-[#191919]' : 'text-[#8A2C2C]'
                    }`}
                  >
                    {m.change >= 0 ? `+${m.change}` : m.change} → {m.newStock}
                  </span>
                </div>
                <p className="text-[11px] text-[#85817A] mt-0.5">
                  {m.variantLabel} · {m.reason}
                </p>
                <p className="text-[10px] text-[#A99B89] mt-1">
                  {m.actor} · {m.timestamp}
                </p>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
};
