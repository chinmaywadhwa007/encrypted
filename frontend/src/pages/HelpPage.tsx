import React, { useState } from 'react';
import { Check, ChevronDown, PhoneCall } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const FAQS = [
  {
    q: 'How does shipping work across India?',
    a: 'All orders above ₹9,999 qualify for complimentary express air delivery across major Indian metro and tier-1/2 cities within 2–4 business days. Orders below ₹9,999 carry a flat ₹499 express shipping fee.',
  },
  {
    q: 'What is your return and size exchange policy?',
    a: 'Unworn garments with original tags intact may be exchanged or returned within 14 days of delivery. Doorstep courier pickup is completely complimentary.',
  },
  {
    q: 'How should I care for ENCRIPTED wool and cashmere garments?',
    a: 'We recommend airing virgin wool coats after wear and steaming lightly on reverse rather than frequent washing. Extra-fine merino and cashmere knits should be hand washed cold and dried flat on a towel.',
  },
  {
    q: 'How do ENCRIPTED silhouettes fit?',
    a: 'Our outerwear is cut with an intentional architectural drape designed to layer comfortably over chunky winter knitwear. Take your usual size for the editorial silhouette shown in the Winter 2026 lookbook.',
  },
];

export const HelpPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);
  const { openCallModal } = useStore();

  return (
    <main
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
      className="min-h-[80vh] py-16 lg:py-24"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-8">
        <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.28em] uppercase">
          ENCRIPTED CONCIERGE
        </p>
        <h1
          style={{ color: 'var(--color-heading)' }}
          className="font-editorial text-4xl sm:text-5xl font-light mt-3"
        >
          Client Care &amp; Help
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }} className="text-[14px] mt-3 max-w-xl font-light">
          Dedicated assistance with sizing, styling, order tracking, and winter
          garment care.
        </p>

        {/* FAQs */}
        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="mt-12 divide-y border-y"
        >
          {FAQS.map((item, idx) => (
            <div key={item.q} style={{ borderColor: 'var(--color-border)' }}>
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span style={{ color: 'var(--color-heading)' }} className="text-[14px] font-medium">
                  {item.q}
                </span>
                <ChevronDown
                  style={{ color: 'var(--color-heading)' }}
                  className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''
                    }`}
                />
              </button>
              {openIdx === idx && (
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="pb-6 text-[13px] leading-relaxed font-light max-w-2xl"
                >
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Contact Concierge */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-alt)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--radius-card)',
          }}
          className="mt-16 p-8 sm:p-10 border"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.26em] uppercase">
                PRIVATE CONCIERGE
              </p>
              <h2 style={{ color: 'var(--color-heading)' }} className="font-editorial text-3xl mt-2">
                Speak With Our Studio Team
              </h2>
            </div>
            <button
              type="button"
              onClick={openCallModal}
              className="sf-btn-outline inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase shrink-0 cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Call Direct</span>
            </button>
          </div>

          {submitted ? (
            <div
              style={{
                backgroundColor: 'var(--color-btn-bg)',
                color: 'var(--color-btn-text)',
                borderRadius: 'var(--radius-card)',
              }}
              className="mt-6 flex items-center gap-3 p-4 text-[12px] tracking-[0.14em] uppercase"
            >
              <Check style={{ color: 'var(--color-accent)' }} className="w-4 h-4" />
              <span>Your message has been received. Our concierge replies within 2 hours.</span>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Full Name"
                className="sf-input px-4 py-3 text-[13px]"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                className="sf-input px-4 py-3 text-[13px]"
              />
              <textarea
                required
                rows={4}
                placeholder="How can our studio team assist you?"
                className="sf-input sm:col-span-2 px-4 py-3 text-[13px]"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="sf-btn-primary px-8 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase cursor-pointer"
                >
                  SEND MESSAGE
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
