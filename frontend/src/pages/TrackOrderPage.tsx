import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Package, Truck } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { formatINR } from '../utils/format';

export const TrackOrderPage: React.FC = () => {
  const { state } = useCms();
  const [searchParams] = useSearchParams();
  const queryOrderId = searchParams.get('id')?.trim().replace(/^#/, '');
  const defaultOrderId = queryOrderId || state.orders[0]?.id || 'ENC-2026-8419';
  const [orderInput, setOrderInput] = useState(defaultOrderId);
  const [searchedId, setSearchedId] = useState(defaultOrderId);

  useEffect(() => {
    if (queryOrderId) {
      setOrderInput(queryOrderId);
      setSearchedId(queryOrderId);
    }
  }, [queryOrderId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim().replace(/^#/, '');
    if (cleaned) setSearchedId(cleaned);
  };

  const matchedOrder = useMemo(() => {
    const target = searchedId.trim().replace(/^#/, '').toUpperCase();
    return state.orders.find((o) => o.id.toUpperCase() === target) ?? null;
  }, [state.orders, searchedId]);

  const statusRank: Record<string, number> = {
    Pending: 0,
    Confirmed: 1,
    Processing: 2,
    Shipped: 3,
    Delivered: 4,
  };

  const rank = matchedOrder ? (statusRank[matchedOrder.fulfillmentStatus] ?? 1) : 3;

  const steps = [
    {
      label: 'Order Confirmed',
      date: matchedOrder ? `${matchedOrder.orderDate} — Verified` : 'Dec 01, 2026 — 11:20 AM',
      done: rank >= 1,
    },
    {
      label: 'Studio Quality Inspection & Archive Packing',
      date: rank >= 2 ? 'Completed at ENCRIPTED Atelier' : 'Scheduled',
      done: rank >= 2,
    },
    {
      label: matchedOrder?.courier
        ? `Dispatched via ${matchedOrder.courier}`
        : 'Dispatched via Express Air Courier',
      date: matchedOrder?.trackingNumber
        ? `AWB: ${matchedOrder.trackingNumber}`
        : rank >= 3
          ? 'In courier transit'
          : 'Awaiting pickup',
      done: rank >= 3,
    },
    {
      label: 'Delivered',
      date: rank >= 4 ? 'Signed & Delivered' : 'Estimated 2–4 business days',
      done: rank >= 4,
    },
  ];

  return (
    <main
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
      className="min-h-[80vh] py-16 lg:py-24"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-8">
        <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.28em] uppercase">
          ENCRIPTED CLIENT SERVICES
        </p>
        <h1
          style={{ color: 'var(--color-heading)' }}
          className="font-editorial text-4xl sm:text-5xl font-light mt-3"
        >
          Track Your Order
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }} className="text-[14px] mt-3 font-light">
          Enter your ENCRIPTED order reference to view live dispatch milestones synchronized with
          our fulfillment desk.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="e.g. ENC-2026-8419"
            className="sf-input flex-1 px-4 py-3.5 text-[13px] tracking-[0.08em] uppercase"
          />
          <button
            type="submit"
            className="sf-btn-primary px-8 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase cursor-pointer"
          >
            TRACK STATUS
          </button>
        </form>

        {/* Quick Reference Pills */}
        {state.orders.length > 0 && (
          <div
            style={{ color: 'var(--color-text-muted)' }}
            className="mt-3 flex flex-wrap items-center gap-2 text-[10px] tracking-[0.14em] uppercase"
          >
            <span>Recent refs:</span>
            {state.orders.slice(0, 3).map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setOrderInput(ord.id);
                  setSearchedId(ord.id);
                }}
                className="underline hover:opacity-100 cursor-pointer"
              >
                #{ord.id}
              </button>
            ))}
          </div>
        )}

        <div className="sf-surface mt-10 p-7 sm:p-9">
          <div
            style={{ borderBottomColor: 'var(--color-border)' }}
            className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b"
          >
            <div className="flex items-center gap-3">
              <Package style={{ color: 'var(--color-heading)' }} className="w-5 h-5" strokeWidth={1.5} />
              <div>
                <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.22em] uppercase">
                  ORDER REFERENCE
                </p>
                <p
                  style={{ color: 'var(--color-heading)' }}
                  className="text-[14px] font-semibold tracking-[0.12em] uppercase"
                >
                  #{searchedId.toUpperCase()}
                </p>
              </div>
            </div>
            <div
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                color: 'var(--color-heading)',
                borderRadius: 'var(--radius-button)',
              }}
              className="flex items-center gap-2 px-3.5 py-2 text-[10px] font-medium tracking-[0.2em] uppercase"
            >
              <Truck className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{matchedOrder ? matchedOrder.fulfillmentStatus : 'IN TRANSIT'}</span>
            </div>
          </div>

          {matchedOrder && (
            <div
              style={{ borderBottomColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
              className="py-5 border-b flex flex-wrap items-center justify-between gap-4 text-[12px]"
            >
              <div>
                <span>Recipient: </span>
                <span style={{ color: 'var(--color-heading)' }} className="font-medium">
                  {matchedOrder.customerName}
                </span>
                {matchedOrder.trackingNumber && (
                  <span className="ml-3">
                    · AWB{' '}
                    <span style={{ color: 'var(--color-heading)' }} className="font-mono">
                      {matchedOrder.trackingNumber}
                    </span>
                  </span>
                )}
              </div>
              <div style={{ color: 'var(--color-heading)' }} className="font-semibold">
                {formatINR(matchedOrder.total)} ({matchedOrder.items.length}{' '}
                {matchedOrder.items.length === 1 ? 'item' : 'items'})
              </div>
            </div>
          )}

          {matchedOrder &&
          (matchedOrder.fulfillmentStatus === 'Cancelled' ||
            matchedOrder.fulfillmentStatus === 'Returned') ? (
            <div
              style={{
                backgroundColor: 'var(--color-surface-alt)',
                borderColor: 'var(--color-border)',
              }}
              className="mt-6 p-5 border text-[13px]"
            >
              This order has been marked as{' '}
              <strong style={{ color: 'var(--color-heading)' }}>{matchedOrder.fulfillmentStatus}</strong>.
              Payment status:{' '}
              <strong style={{ color: 'var(--color-heading)' }}>{matchedOrder.paymentStatus}</strong>.
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {steps.map((step, i) => (
                <div key={step.label} className="flex items-start gap-4">
                  <div
                    style={{
                      backgroundColor: step.done ? 'var(--color-btn-bg)' : 'transparent',
                      borderColor: step.done ? 'var(--color-btn-bg)' : 'var(--color-border)',
                      color: step.done ? 'var(--color-btn-text)' : 'var(--color-text-muted)',
                      borderRadius: 'var(--radius-button)',
                    }}
                    className="w-6 h-6 mt-0.5 flex items-center justify-center shrink-0 border"
                  >
                    {step.done ? (
                      <Check className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : (
                      <span className="text-[10px]">{i + 1}</span>
                    )}
                  </div>
                  <div>
                    <p
                      style={{
                        color: step.done ? 'var(--color-heading)' : 'var(--color-text-muted)',
                      }}
                      className="text-[13px] font-medium"
                    >
                      {step.label}
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11px] mt-0.5">
                      {step.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
