import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Edit3, Plus, Tag, Trash2, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
} from '../components/AdminUI';
import { formatINR } from '../../utils/format';
import type { Coupon } from '../types/admin';

const couponSchema = z.object({
  code: z.string().trim().min(3, 'Code must be at least 3 characters').max(24),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(1, 'Discount value must be greater than 0'),
  minPurchase: z.number().min(0, 'Minimum purchase cannot be negative'),
  usageLimit: z.number().int().min(1, 'Usage limit must be at least 1'),
  expiryDate: z.string().min(4, 'Select an expiry date'),
  categoryRestriction: z.string(),
  productRestriction: z.string(),
  active: z.boolean(),
});

type CouponFormValues = z.infer<typeof couponSchema>;

export const AdminDiscountsPage: React.FC = () => {
  const { state, saveCoupon, deleteCoupon, notifyAdmin } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      type: 'percentage',
      value: 15,
      minPurchase: 5000,
      usageLimit: 250,
      expiryDate: '2026-12-31',
      categoryRestriction: 'All',
      productRestriction: 'All',
      active: true,
    },
  });

  const discountType = watch('type');

  if (!can('discounts:manage')) {
    return <AccessDeniedPanel requiredRole="Admin" />;
  }

  const openCreate = () => {
    setEditingCoupon(null);
    reset({
      code: '',
      type: 'percentage',
      value: 15,
      minPurchase: 5000,
      usageLimit: 250,
      expiryDate: '2026-12-31',
      categoryRestriction: 'All',
      productRestriction: 'All',
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    reset({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minPurchase: coupon.minPurchase,
      usageLimit: coupon.usageLimit,
      expiryDate: coupon.expiryDate,
      categoryRestriction: coupon.categoryRestriction,
      productRestriction: coupon.productRestriction,
      active: coupon.active,
    });
    setModalOpen(true);
  };

  const onSubmit = (values: CouponFormValues) => {
    const clampedValue = values.type === 'percentage' ? Math.min(90, values.value) : values.value;
    const payload: Coupon = {
      id: editingCoupon ? editingCoupon.id : `cpn-${Date.now()}`,
      code: values.code.trim().toUpperCase(),
      type: values.type,
      value: clampedValue,
      minPurchase: values.minPurchase,
      usageLimit: values.usageLimit,
      usedCount: editingCoupon ? editingCoupon.usedCount : 0,
      expiryDate: values.expiryDate,
      categoryRestriction: values.categoryRestriction,
      productRestriction: values.productRestriction,
      active: values.active,
    };
    saveCoupon(payload, currentUser?.name);
    setModalOpen(false);
  };

  const toggleActive = (coupon: Coupon) => {
    saveCoupon({ ...coupon, active: !coupon.active }, currentUser?.name);
  };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    notifyAdmin(`Copied "${code}" to clipboard`, 'info');
  };

  const activeCount = state.coupons.filter((c) => c.active).length;
  const totalRedemptions = state.coupons.reduce((acc, c) => acc + c.usedCount, 0);

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Discounts & Coupons"
        description="Configure promotional codes, percentage or fixed-INR offers, minimum order thresholds, and category restrictions. Active codes validate live in storefront checkout."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Coupon</span>
          </button>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            ACTIVE PROMOTIONS
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">{activeCount}</p>
          <p className="text-[11px] text-[#85817A] mt-1">
            Of {state.coupons.length} configured codes
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            TOTAL REDEMPTIONS
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">{totalRedemptions}</p>
          <p className="text-[11px] text-[#A99B89] mt-1">Applied in storefront bag</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            LIVE CHECKOUT SYNC
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">Enabled</p>
          <p className="text-[11px] text-[#85817A] mt-1">Try WINTER2026 in storefront Cart</p>
        </AdminCard>
      </div>

      {/* Coupons Table */}
      {state.coupons.length === 0 ? (
        <EmptyState
          title="No Promotional Codes Yet"
          description="Create your first winter campaign discount or VIP coupon."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] tracking-[0.16em] uppercase cursor-pointer"
            >
              Create First Coupon
            </button>
          }
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E6E1] bg-[#FAF9F6] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                  <th className="py-3.5 px-5">Code</th>
                  <th className="py-3.5 px-4">Benefit</th>
                  <th className="py-3.5 px-4">Min Order</th>
                  <th className="py-3.5 px-4">Usage</th>
                  <th className="py-3.5 px-4">Scope</th>
                  <th className="py-3.5 px-4">Expiry</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1] text-[13px]">
                {state.coupons.map((coupon) => {
                  const pct = Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100));
                  return (
                    <tr key={coupon.id} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-4 px-5">
                        <div className="inline-flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-[#A99B89]" />
                          <span className="font-mono text-[13px] font-semibold text-[#191919]">
                            {coupon.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyCode(coupon.code)}
                            title="Copy code"
                            className="text-[#85817A] hover:text-[#191919] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-medium text-[#191919]">
                        {coupon.type === 'percentage'
                          ? `${coupon.value}% OFF`
                          : `${formatINR(coupon.value)} OFF`}
                      </td>
                      <td className="py-4 px-4 text-[#85817A]">
                        {coupon.minPurchase > 0 ? formatINR(coupon.minPurchase) : 'No minimum'}
                      </td>
                      <td className="py-4 px-4 min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px] text-[#85817A] mb-1">
                          <span>
                            {coupon.usedCount} / {coupon.usageLimit}
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1 bg-[#EFECE5] w-full overflow-hidden">
                          <div className="h-full bg-[#191919]" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[12px] text-[#85817A]">
                        <p>{coupon.categoryRestriction}</p>
                        {coupon.productRestriction !== 'All' && (
                          <p className="text-[10px] text-[#A99B89] truncate max-w-[140px]">
                            {coupon.productRestriction}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 text-[#85817A] whitespace-nowrap">
                        {coupon.expiryDate}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => toggleActive(coupon)}
                          className="cursor-pointer"
                          title="Click to toggle status"
                        >
                          <StatusBadge status={coupon.active ? 'Active' : 'Inactive'} />
                        </button>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(coupon)}
                            className="p-2 border border-[#E8E6E1] text-[#191919] hover:border-[#191919] cursor-pointer"
                            title="Edit coupon"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(coupon)}
                            className="p-2 border border-[#E8E6E1] text-[#85817A] hover:text-[#8A2C2C] hover:border-[#8A2C2C] cursor-pointer"
                            title="Delete coupon"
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

      {/* Create / Edit Coupon Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-[#171717]/60 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative z-10 w-full max-w-lg bg-[#FFFFFF] border border-[#E8E6E1] p-7 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A99B89]">
                    PROMOTION ENGINE
                  </p>
                  <h2 className="font-editorial text-2xl text-[#191919] mt-1">
                    {editingCoupon ? `Edit ${editingCoupon.code}` : 'Create Discount Code'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-[#85817A] hover:text-[#191919] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Coupon Code *
                    </label>
                    <input
                      type="text"
                      {...register('code')}
                      placeholder="e.g. WINTER2026"
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] font-mono uppercase text-[#191919] focus:outline-none focus:border-[#191919]"
                    />
                    {errors.code && (
                      <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.code.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Discount Type *
                    </label>
                    <select
                      {...register('type')}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (INR ₹)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      {discountType === 'percentage' ? 'Percent (%)' : 'Amount (₹)'}
                    </label>
                    <input
                      type="number"
                      {...register('value', { valueAsNumber: true })}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    />
                    {errors.value && (
                      <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.value.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Min Purchase (₹)
                    </label>
                    <input
                      type="number"
                      {...register('minPurchase', { valueAsNumber: true })}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Usage Limit
                    </label>
                    <input
                      type="number"
                      {...register('usageLimit', { valueAsNumber: true })}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Expiry Date *
                    </label>
                    <input
                      type="date"
                      {...register('expiryDate')}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Category Scope
                    </label>
                    <select
                      {...register('categoryRestriction')}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    >
                      <option value="All">All Categories</option>
                      {state.categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                      <option value="Outerwear">Outerwear</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Product Scope
                    </label>
                    <select
                      {...register('productRestriction')}
                      className="w-full px-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    >
                      <option value="All">All Products</option>
                      {state.products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('active')}
                    className="w-4 h-4 accent-[#191919]"
                  />
                  <span className="text-[12px] text-[#191919]">
                    Active immediately on storefront checkout
                  </span>
                </label>

                <div className="pt-4 border-t border-[#E8E6E1] flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 border border-[#E8E6E1] text-[11px] tracking-[0.16em] uppercase text-[#191919] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] cursor-pointer"
                  >
                    {editingCoupon ? 'Save Changes' : 'Create Coupon'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.code ?? 'Coupon'}?`}
        description="Customers will no longer be able to apply this promotional code at checkout."
        confirmLabel="Delete Coupon"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCoupon(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
