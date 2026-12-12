import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { formatINR } from '../../utils/format';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
} from '../components/AdminUI';

export const AdminProductsPage: React.FC = () => {
  const {
    state,
    deleteProduct,
    duplicateProduct,
    bulkUpdateProductStatus,
    bulkDeleteProducts,
  } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'updated' | 'price-asc' | 'price-desc' | 'stock-asc'>('updated');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);

  const getProductTotalStock = (p: (typeof state.products)[number]) =>
    p.variants.reduce((sum, v) => sum + v.stock, 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.products.filter((p) => {
      const stock = getProductTotalStock(p);
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q);
      const catOk = categoryFilter === 'all' || p.department === categoryFilter;
      const availOk =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'in-stock' && stock > state.settings.lowStockThreshold) ||
        (availabilityFilter === 'low-stock' &&
          stock > 0 &&
          p.variants.some((v) => v.stock <= state.settings.lowStockThreshold)) ||
        (availabilityFilter === 'out-of-stock' && stock === 0) ||
        (availabilityFilter === 'draft' && p.status === 'Draft');
      return qOk && catOk && availOk;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'stock-asc':
        sorted.sort((a, b) => getProductTotalStock(a) - getProductTotalStock(b));
        break;
      default:
        break;
    }
    return sorted;
  }, [state.products, query, categoryFilter, availabilityFilter, sortBy, state.settings.lowStockThreshold]);

  if (!can('products:manage')) {
    return <AccessDeniedPanel requiredRole="Product / Admin" />;
  }

  const allSelected = filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Products"
        description="Create, edit, duplicate, and manage pricing, media galleries, variants, and publishing status across ENCRIPTED."
        actions={
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Product</span>
          </Link>
        }
      />

      {/* Filter & Search Bar */}
      <AdminCard className="p-4 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, SKU, or department..."
            className="w-full bg-[#F5F4F0] border border-[#E8E6E1] pl-9 pr-3 py-2 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#FFFFFF] border border-[#E8E6E1] px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#191919] focus:outline-none focus:border-[#191919]"
          >
            <option value="all">All Categories</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Kids</option>
            <option value="accessories">Accessories</option>
          </select>

          <select
            aria-label="Filter by availability"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="bg-[#FFFFFF] border border-[#E8E6E1] px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#191919] focus:outline-none focus:border-[#191919]"
          >
            <option value="all">All Availability</option>
            <option value="in-stock">Healthy Stock</option>
            <option value="low-stock">Low Stock Alerts</option>
            <option value="out-of-stock">Out of Stock</option>
            <option value="draft">Drafts Only</option>
          </select>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-[#FFFFFF] border border-[#E8E6E1] px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#191919] focus:outline-none focus:border-[#191919]"
          >
            <option value="updated">Sort: Latest</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="stock-asc">Stock: Low → High</option>
          </select>
        </div>
      </AdminCard>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="mb-4 px-5 py-3 bg-[#171717] text-[#F5F4F0] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] tracking-[0.18em] uppercase">
            {selectedIds.length} product(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'Published', currentUser?.name);
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 bg-[#F5F4F0] text-[#171717] text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'Draft', currentUser?.name);
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 border border-white/25 text-[10px] tracking-[0.16em] uppercase hover:border-white cursor-pointer"
            >
              Set Draft
            </button>
            <button
              type="button"
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'Archived', currentUser?.name);
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 border border-white/25 text-[10px] tracking-[0.16em] uppercase hover:border-white cursor-pointer"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteConfirm(true)}
              className="px-3 py-1.5 bg-[#8A2C2C] text-[#FFFFFF] text-[10px] tracking-[0.16em] uppercase cursor-pointer"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Product Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No products match your filters"
          description="Adjust your search terms or create a new Winter 2026 silhouette."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
                setAvailabilityFilter('all');
              }}
              className="px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[10px] tracking-[0.2em] uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="bg-[#F5F4F0] border-b border-[#E8E6E1] text-[10px] tracking-[0.18em] uppercase text-[#85817A]">
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all products"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="accent-[#191919] cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-3 font-medium">Product</th>
                  <th className="py-3.5 px-4 font-medium">SKU</th>
                  <th className="py-3.5 px-4 font-medium">Category</th>
                  <th className="py-3.5 px-4 font-medium">Price (INR)</th>
                  <th className="py-3.5 px-4 font-medium">Stock</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1]">
                {filtered.map((product) => {
                  const totalStock = getProductTotalStock(product);
                  const hasLow = product.variants.some(
                    (v) => v.stock <= state.settings.lowStockThreshold,
                  );
                  return (
                    <tr key={product.id} className="hover:bg-[#F5F4F0]/55 transition-colors">
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          aria-label={`Select ${product.name}`}
                          checked={selectedIds.includes(product.id)}
                          onChange={() => toggleSelect(product.id)}
                          className="accent-[#191919] cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-11 h-14 object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/admin/products/${product.id}/edit`}
                              className="font-medium text-[#191919] hover:underline block truncate max-w-[220px]"
                            >
                              {product.name}
                            </Link>
                            <p className="text-[11px] text-[#85817A] truncate max-w-[220px]">
                              {product.subtitle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#85817A]">
                        {product.sku}
                      </td>
                      <td className="py-3.5 px-4 uppercase tracking-[0.14em] text-[10px] text-[#191919]">
                        {product.department}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#191919]">
                          {formatINR(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="block text-[10px] text-[#85817A] line-through">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[12px] font-medium ${
                            totalStock === 0
                              ? 'text-[#8A2C2C]'
                              : hasLow
                                ? 'text-[#8A6D3B]'
                                : 'text-[#191919]'
                          }`}
                        >
                          {totalStock} units
                        </span>
                        <span className="block text-[10px] text-[#85817A]">
                          {product.variants.length} variants
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={product.status} />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            title="Edit product"
                            className="p-2 border border-[#E8E6E1] text-[#191919] hover:border-[#191919] transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => duplicateProduct(product.id, currentUser?.name)}
                            title="Duplicate product"
                            className="p-2 border border-[#E8E6E1] text-[#191919] hover:border-[#191919] transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: product.id, name: product.name })}
                            title="Delete product"
                            className="p-2 border border-[#E8E6E1] text-[#85817A] hover:text-[#8A2C2C] hover:border-[#8A2C2C] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This removes the product from the local catalog and live storefront immediately."
        confirmLabel="Delete Product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProduct(deleteTarget.id, currentUser?.name);
          setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        open={bulkDeleteConfirm}
        title={`Delete ${selectedIds.length} selected product(s)?`}
        description="All selected products will be permanently removed from the catalog."
        confirmLabel="Delete All"
        onCancel={() => setBulkDeleteConfirm(false)}
        onConfirm={() => {
          bulkDeleteProducts(selectedIds, currentUser?.name);
          setSelectedIds([]);
          setBulkDeleteConfirm(false);
        }}
      />
    </div>
  );
};
