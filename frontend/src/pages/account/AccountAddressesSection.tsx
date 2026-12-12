import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { customerAccountApi } from '../../services/customerAccountApi';
import type { CustomerAddress, CustomerAddressInput } from '../../types/account';

const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']),
  fullName: z.string().trim().min(2, 'Full name is required'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{8,17}$/, 'Enter a valid phone number'),
  houseNumber: z.string().trim().min(1, 'House / apartment number is required'),
  street: z.string().trim().min(3, 'Street and locality are required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State / province is required'),
  postalCode: z.string().trim().min(4, 'Enter a valid postal / PIN code').max(12),
  country: z.string().trim().min(2, 'Country is required'),
  isDefault: z.boolean(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

interface AccountAddressesSectionProps {
  customerId: string;
  defaultRecipientName: string;
  defaultPhone: string;
  addresses: CustomerAddress[];
  onAddressesUpdated: (next: CustomerAddress[]) => void;
}

export const AccountAddressesSection: React.FC<AccountAddressesSectionProps> = ({
  customerId,
  defaultRecipientName,
  defaultPhone,
  addresses,
  onAddressesUpdated,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [busyAddressId, setBusyAddressId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: 'Home',
      fullName: defaultRecipientName,
      phone: defaultPhone,
      houseNumber: '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      isDefault: addresses.length === 0,
    },
  });

  const openAddForm = () => {
    setStatusBanner(null);
    setEditingId(null);
    reset({
      label: 'Home',
      fullName: defaultRecipientName,
      phone: defaultPhone,
      houseNumber: '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      isDefault: addresses.length === 0,
    });
    setFormOpen(true);
  };

  const openEditForm = (addr: CustomerAddress) => {
    setStatusBanner(null);
    setEditingId(addr.id);
    reset({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      houseNumber: addr.houseNumber,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: addr.isDefault,
    });
    setFormOpen(true);
  };

  const onSubmit = async (values: AddressFormValues) => {
    setStatusBanner(null);
    const payload: CustomerAddressInput = { ...values };
    const res = editingId
      ? await customerAccountApi.updateAddress(customerId, editingId, payload)
      : await customerAccountApi.createAddress(customerId, payload);

    if (!res.ok || !res.data) {
      setStatusBanner({
        tone: 'error',
        message: res.error ?? 'Could not save address. Please try again.',
      });
      return;
    }

    onAddressesUpdated(res.data);
    setFormOpen(false);
    setEditingId(null);
    setStatusBanner({
      tone: 'success',
      message: editingId
        ? 'Delivery address updated.'
        : 'New delivery address added to your address book.',
    });
  };

  const handleSetDefault = async (addressId: string) => {
    setStatusBanner(null);
    setBusyAddressId(addressId);
    const res = await customerAccountApi.setDefaultAddress(customerId, addressId);
    setBusyAddressId(null);
    if (!res.ok || !res.data) {
      setStatusBanner({
        tone: 'error',
        message: res.error ?? 'Could not update default address.',
      });
      return;
    }
    onAddressesUpdated(res.data);
    setStatusBanner({ tone: 'success', message: 'Default shipping address updated.' });
  };

  const handleDelete = async (addressId: string) => {
    setStatusBanner(null);
    setBusyAddressId(addressId);
    const res = await customerAccountApi.deleteAddress(customerId, addressId);
    setBusyAddressId(null);
    setDeletingId(null);
    if (!res.ok || !res.data) {
      setStatusBanner({
        tone: 'error',
        message: res.error ?? 'Could not remove address.',
      });
      return;
    }
    onAddressesUpdated(res.data);
    setStatusBanner({ tone: 'success', message: 'Address removed from your address book.' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        style={{ borderBottomColor: 'var(--color-border)' }}
        className="pb-5 border-b flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p
            style={{ color: 'var(--color-accent)' }}
            className="text-[10px] font-medium tracking-[0.26em] uppercase"
          >
            SHIPPING DESTINATIONS
          </p>
          <h1
            style={{ color: 'var(--color-heading)' }}
            className="font-editorial text-3xl sm:text-4xl mt-1.5"
          >
            Address Book
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
            Manage delivery addresses for seamless express checkout across India and worldwide.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Address</span>
        </button>
      </div>

      <AnimatePresence>
        {statusBanner && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role={statusBanner.tone === 'error' ? 'alert' : 'status'}
            style={{
              borderColor:
                statusBanner.tone === 'error' ? '#D6A4A0' : 'var(--color-border)',
              backgroundColor:
                statusBanner.tone === 'error' ? 'rgba(180,56,46,0.1)' : 'var(--color-surface-alt)',
              color: statusBanner.tone === 'error' ? '#9B2E26' : 'var(--color-heading)',
            }}
            className="border px-4 py-3 text-[12.5px] flex items-center gap-2.5"
          >
            {statusBanner.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{statusBanner.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit Address Panel */}
      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24 }}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-primary)',
              borderRadius: 'var(--radius-card)',
            }}
            className="border p-6 sm:p-7 space-y-5"
          >
            <div
              style={{ borderBottomColor: 'var(--color-border)' }}
              className="pb-3.5 border-b flex items-center justify-between gap-3"
            >
              <h2
                style={{ color: 'var(--color-heading)' }}
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
              >
                {editingId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                aria-label="Close address form"
                className="p-1 hover:opacity-65 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-label"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Address Label
                  </label>
                  <select
                    id="addr-label"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('label')}
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-full-name"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Full Name *
                  </label>
                  <input
                    id="addr-full-name"
                    type="text"
                    placeholder="Aarav Mehta"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-phone"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="addr-phone"
                    type="tel"
                    placeholder="+91 98201 44210"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-house"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    House / Flat / Suite Number *
                  </label>
                  <input
                    id="addr-house"
                    type="text"
                    placeholder="402, Sea Breeze"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('houseNumber')}
                  />
                  {errors.houseNumber && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.houseNumber.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-street"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Street / Locality *
                  </label>
                  <input
                    id="addr-street"
                    type="text"
                    placeholder="Pali Hill, Bandra West"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('street')}
                  />
                  {errors.street && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.street.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-city"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    City *
                  </label>
                  <input
                    id="addr-city"
                    type="text"
                    placeholder="Mumbai"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('city')}
                  />
                  {errors.city && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-state"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    State *
                  </label>
                  <input
                    id="addr-state"
                    type="text"
                    placeholder="Maharashtra"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('state')}
                  />
                  {errors.state && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.state.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-postal"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Postal Code *
                  </label>
                  <input
                    id="addr-postal"
                    type="text"
                    placeholder="400050"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('postalCode')}
                  />
                  {errors.postalCode && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.postalCode.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="addr-country"
                    style={{ color: 'var(--color-text-muted)' }}
                    className="block text-[10px] font-medium tracking-[0.2em] uppercase"
                  >
                    Country *
                  </label>
                  <input
                    id="addr-country"
                    type="text"
                    placeholder="India"
                    className="sf-input w-full px-3.5 py-2.5 text-[13px]"
                    {...register('country')}
                  />
                  {errors.country && (
                    <p role="alert" className="text-[11px] text-[#9B2E26]">
                      {errors.country.message}
                    </p>
                  )}
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 pt-1 text-[12.5px] cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-[var(--color-primary)]"
                  {...register('isDefault')}
                />
                <span style={{ color: 'var(--color-heading)' }}>
                  Set as default delivery address
                </span>
              </label>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="sf-btn-primary px-6 py-3 text-[10.5px] font-medium tracking-[0.22em] uppercase inline-flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingId ? 'Save Address Changes' : 'Save Address'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="sf-btn-outline px-5 py-3 text-[10.5px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Address Cards Grid */}
      {addresses.length === 0 ? (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--radius-card)',
          }}
          className="border p-10 text-center space-y-3"
        >
          <MapPin
            style={{ color: 'var(--color-accent)' }}
            className="w-8 h-8 mx-auto"
            strokeWidth={1.3}
          />
          <h2 style={{ color: 'var(--color-heading)' }} className="font-editorial text-2xl">
            No Saved Addresses Yet
          </h2>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[12.5px] max-w-md mx-auto"
          >
            Add your home or office shipping address to speed up future Winter 2026 orders.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="sf-btn-primary px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center gap-2 mt-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add First Address</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => {
            const isBusy = busyAddressId === addr.id;
            return (
              <article
                key={addr.id}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: addr.isDefault ? 'var(--color-primary)' : 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: 'var(--color-accent)' }}
                      className="text-[10px] font-semibold tracking-[0.22em] uppercase"
                    >
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span
                        style={{
                          backgroundColor: 'var(--color-btn-bg)',
                          color: 'var(--color-btn-text)',
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.18em] uppercase"
                      >
                        <Check className="w-2.5 h-2.5" />
                        <span>Default</span>
                      </span>
                    )}
                  </div>

                  <p style={{ color: 'var(--color-heading)' }} className="text-[14px] font-medium">
                    {addr.fullName}
                  </p>
                  <div
                    style={{ color: 'var(--color-text-muted)' }}
                    className="text-[12.5px] leading-relaxed space-y-0.5"
                  >
                    <p>
                      {addr.houseNumber}, {addr.street}
                    </p>
                    <p>
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                    <p>{addr.country}</p>
                    <p className="pt-1">{addr.phone}</p>
                  </div>
                </div>

                <div
                  style={{ borderTopColor: 'var(--color-border)' }}
                  className="pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.16em]"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditForm(addr)}
                      style={{ color: 'var(--color-heading)' }}
                      className="inline-flex items-center gap-1.5 font-medium hover:opacity-70 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {deletingId === addr.id ? (
                      <span className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(addr.id)}
                          className="text-[#9B2E26] font-semibold underline cursor-pointer"
                        >
                          Confirm Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(null)}
                          style={{ color: 'var(--color-text-muted)' }}
                          className="cursor-pointer"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeletingId(addr.id)}
                        style={{ color: 'var(--color-text-muted)' }}
                        className="inline-flex items-center gap-1.5 hover:text-[#9B2E26] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  {!addr.isDefault && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSetDefault(addr.id)}
                      style={{ color: 'var(--color-heading)' }}
                      className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:opacity-70 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Star className="w-3 h-3" />
                      )}
                      <span>Set Default</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
