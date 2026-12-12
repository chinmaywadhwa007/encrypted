import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { customerAccountApi } from '../../services/customerAccountApi';
import type {
  CustomerPaymentPreferences,
  PreferredPaymentMethod,
  SavedPaymentInstrument,
} from '../../types/account';

interface AccountPaymentsSectionProps {
  customerId: string;
  payments: CustomerPaymentPreferences;
  onPaymentsUpdated: (next: CustomerPaymentPreferences) => void;
}

export const AccountPaymentsSection: React.FC<AccountPaymentsSectionProps> = ({
  customerId,
  payments,
  onPaymentsUpdated,
}) => {
  const { state } = useCms();
  const gateways = state.settings.paymentGateways;

  const [preferredMethod, setPreferredMethod] = useState<PreferredPaymentMethod>(
    payments.preferredMethod,
  );
  const [gstInvoiceEnabled, setGstInvoiceEnabled] = useState(payments.gstInvoiceEnabled);
  const [gstin, setGstin] = useState(payments.gstin ?? '');
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(
    payments.billingSameAsShipping,
  );
  const [newUpiInput, setNewUpiInput] = useState('');
  const [upiError, setUpiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  const methodOptions: {
    id: PreferredPaymentMethod;
    label: string;
    desc: string;
    enabled: boolean;
    icon: React.ComponentType<{
      className?: string;
      strokeWidth?: number;
      style?: React.CSSProperties;
    }>;
  }[] = [
    {
      id: 'upi',
      label: 'UPI Instant Pay',
      desc: 'GPay, PhonePe, Paytm & BHIM UPI',
      enabled: gateways.upi,
      icon: Smartphone,
    },
    {
      id: 'cards',
      label: 'Credit / Debit Cards',
      desc: 'Visa, Mastercard, Amex & RuPay via PCI gateway',
      enabled: gateways.cards,
      icon: CreditCard,
    },
    {
      id: 'netbanking',
      label: 'NetBanking',
      desc: 'Direct settlement across major Indian banks',
      enabled: gateways.netbanking,
      icon: Building2,
    },
    {
      id: 'cod',
      label: 'Cash on Delivery',
      desc: 'Pay upon studio courier arrival',
      enabled: gateways.cod,
      icon: Wallet,
    },
  ];

  const handleSavePreferences = async () => {
    setStatusBanner(null);
    if (gstInvoiceEnabled && gstin.trim() && !/^[0-9A-Z]{15}$/i.test(gstin.trim())) {
      setStatusBanner({
        tone: 'error',
        message: 'Enter a valid 15-character Indian GSTIN or disable GST invoicing.',
      });
      return;
    }

    setSaving(true);
    const res = await customerAccountApi.updatePaymentPreferences(customerId, {
      preferredMethod,
      gstInvoiceEnabled,
      gstin: gstInvoiceEnabled ? gstin.trim().toUpperCase() : '',
      billingSameAsShipping,
    });
    setSaving(false);

    if (!res.ok || !res.data) {
      setStatusBanner({
        tone: 'error',
        message: res.error ?? 'Could not save payment preferences.',
      });
      return;
    }

    onPaymentsUpdated(res.data);
    setStatusBanner({
      tone: 'success',
      message: 'Payment and billing preferences updated.',
    });
  };

  const handleAddUpiHandle = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpiError(null);
    setStatusBanner(null);
    const trimmed = newUpiInput.trim().toLowerCase();
    if (!/^[a-z0-9._-]{2,}@[a-z]{2,}$/i.test(trimmed)) {
      setUpiError('Enter a valid UPI ID (e.g. name@okhdfcbank).');
      return;
    }

    const [prefix, bank] = trimmed.split('@');
    const masked = `${prefix.slice(0, Math.min(4, prefix.length))}••••@${bank}`;

    const newItem: SavedPaymentInstrument = {
      id: `pm-upi-${Date.now().toString(36)}`,
      type: 'upi',
      label: 'Saved UPI Handle',
      maskedIdentifier: masked,
      isDefault: payments.savedInstruments.length === 0,
      addedAt: new Date().toISOString().slice(0, 10),
    };

    const nextInstruments = [...payments.savedInstruments, newItem];
    setSaving(true);
    const res = await customerAccountApi.updatePaymentPreferences(customerId, {
      savedInstruments: nextInstruments,
    });
    setSaving(false);

    if (!res.ok || !res.data) {
      setUpiError(res.error ?? 'Could not save UPI handle.');
      return;
    }

    onPaymentsUpdated(res.data);
    setNewUpiInput('');
    setStatusBanner({ tone: 'success', message: 'Masked UPI handle saved to preferences.' });
  };

  const handleRemoveInstrument = async (id: string) => {
    setStatusBanner(null);
    const remaining = payments.savedInstruments.filter((item) => item.id !== id);
    if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    const res = await customerAccountApi.updatePaymentPreferences(customerId, {
      savedInstruments: remaining,
    });
    if (res.ok && res.data) {
      onPaymentsUpdated(res.data);
      setStatusBanner({ tone: 'success', message: 'Saved payment preference removed.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div style={{ borderBottomColor: 'var(--color-border)' }} className="pb-5 border-b">
        <p
          style={{ color: 'var(--color-accent)' }}
          className="text-[10px] font-medium tracking-[0.26em] uppercase"
        >
          BILLING &amp; CHECKOUT
        </p>
        <h1
          style={{ color: 'var(--color-heading)' }}
          className="font-editorial text-3xl sm:text-4xl mt-1.5"
        >
          Payment Preferences
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
          Select your preferred checkout method and billing invoice preferences.
        </p>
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

      {/* Preferred Checkout Method */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div>
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Default Checkout Method
          </h2>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-1">
            Pre-selected automatically whenever you proceed to checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {methodOptions.map((option) => {
            const Icon = option.icon;
            const selected = preferredMethod === option.id;
            return (
              <button
                key={option.id}
                type="button"
                disabled={!option.enabled}
                onClick={() => setPreferredMethod(option.id)}
                style={{
                  backgroundColor: selected ? 'var(--color-surface-alt)' : 'transparent',
                  borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border p-4 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div className="flex items-start gap-3">
                  <Icon
                    style={{ color: 'var(--color-heading)' }}
                    className="w-4 h-4 mt-0.5 shrink-0"
                    strokeWidth={1.6}
                  />
                  <div>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                      {option.label}
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] mt-0.5">
                      {option.enabled ? option.desc : 'Currently unavailable'}
                    </p>
                  </div>
                </div>
                {selected && (
                  <Check
                    style={{ color: 'var(--color-primary)' }}
                    className="w-4 h-4 shrink-0"
                    strokeWidth={2}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Billing & GST Options */}
        <div
          style={{ borderTopColor: 'var(--color-border)' }}
          className="pt-5 border-t space-y-3.5"
        >
          <label className="flex items-center gap-3 text-[13px] cursor-pointer">
            <input
              type="checkbox"
              checked={billingSameAsShipping}
              onChange={(e) => setBillingSameAsShipping(e.target.checked)}
              className="w-4 h-4 accent-[var(--color-primary)]"
            />
            <span style={{ color: 'var(--color-heading)' }}>
              Use my default shipping address as my billing address
            </span>
          </label>

          <label className="flex items-center gap-3 text-[13px] cursor-pointer">
            <input
              type="checkbox"
              checked={gstInvoiceEnabled}
              onChange={(e) => setGstInvoiceEnabled(e.target.checked)}
              className="w-4 h-4 accent-[var(--color-primary)]"
            />
            <span style={{ color: 'var(--color-heading)' }}>
              Include Business GSTIN on order tax invoices
            </span>
          </label>

          {gstInvoiceEnabled && (
            <div className="pl-7 max-w-sm space-y-1.5">
              <label
                htmlFor="account-gstin"
                style={{ color: 'var(--color-text-muted)' }}
                className="block text-[10px] font-medium tracking-[0.2em] uppercase"
              >
                15-Character GSTIN
              </label>
              <input
                id="account-gstin"
                type="text"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="27ABCDE1234F1Z5"
                className="sf-input w-full px-3.5 py-2 text-[13px] font-mono uppercase"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSavePreferences}
          className="sf-btn-primary px-6 py-3 text-[10.5px] font-medium tracking-[0.22em] uppercase inline-flex items-center gap-2 cursor-pointer"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>Save Payment Preferences</span>
        </button>
      </div>

      {/* Saved Masked UPI Handles & Card Vault Security Notice */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--radius-card)',
        }}
        className="border p-6 sm:p-7 space-y-5"
      >
        <div>
          <h2
            style={{ color: 'var(--color-heading)' }}
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Saved UPI Handles &amp; Tokenized Vault
          </h2>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-1">
            Store a masked UPI handle for quicker checkout. Raw card numbers and CVVs are never collected or stored on the frontend.
          </p>
        </div>

        {payments.savedInstruments.length > 0 && (
          <div className="space-y-2.5">
            {payments.savedInstruments.map((inst) => (
              <div
                key={inst.id}
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderColor: 'var(--color-border)',
                }}
                className="border px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                    {inst.maskedIdentifier}
                  </p>
                  <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px]">
                    {inst.label} · Added {inst.addedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveInstrument(inst.id)}
                  aria-label={`Remove ${inst.maskedIdentifier}`}
                  style={{ color: 'var(--color-text-muted)' }}
                  className="p-1.5 hover:text-[#9B2E26] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddUpiHandle} className="flex flex-col sm:flex-row gap-3 max-w-lg">
          <div className="flex-1 space-y-1">
            <input
              type="text"
              value={newUpiInput}
              onChange={(e) => {
                setNewUpiInput(e.target.value);
                setUpiError(null);
              }}
              placeholder="Add UPI handle (e.g. name@okhdfcbank)"
              className="sf-input w-full px-3.5 py-2.5 text-[13px]"
            />
            {upiError && (
              <p role="alert" className="text-[11px] text-[#9B2E26]">
                {upiError}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="sf-btn-outline px-5 py-2.5 text-[10.5px] font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add UPI</span>
          </button>
        </form>

        {/* Honest PCI Vault Integration Banner */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-alt)',
            borderColor: 'var(--color-border)',
          }}
          className="border p-4 flex items-start gap-3 text-[11.5px]"
        >
          <ShieldCheck
            style={{ color: 'var(--color-accent)' }}
            className="w-4 h-4 shrink-0 mt-0.5"
          />
          <div className="space-y-1">
            <p
              style={{ color: 'var(--color-heading)' }}
              className="font-semibold uppercase tracking-[0.14em] text-[10px]"
            >
              PCI-DSS Card Tokenization Endpoint Required for Saved Cards
            </p>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Saving credit or debit cards requires a PCI-compliant gateway token vault (such as Razorpay TokenHQ / Stripe SetupIntents) behind{' '}
              <code className="font-mono text-[11px]">PATCH /api/v1/account/payment-preferences</code>.
              No card numbers are ever persisted in browser storage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
