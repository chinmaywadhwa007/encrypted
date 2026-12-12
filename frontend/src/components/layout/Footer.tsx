import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { openAppModal, openCallModal } = useStore();
  const { state, addSubscriber } = useCms();

  const newsletterSec = state.homepagePublished.find((s) => s.type === 'newsletter');
  const footerSec = state.homepagePublished.find((s) => s.type === 'footer');

  if (footerSec && !footerSec.enabled) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    addSubscriber(email, 'Homepage Footer');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      style={{
        backgroundColor: 'var(--color-footer-bg)',
        color: 'var(--color-footer-text)',
        borderTop: 'var(--border-width) solid var(--color-border)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-20 pb-12">
        <div
          style={{ borderBottomColor: 'color-mix(in srgb, var(--color-footer-text) 16%, transparent)' }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b"
        >
          {/* Newsletter & Brand Statement */}
          <div className="lg:col-span-4 space-y-6">
            {newsletterSec?.enabled !== false ? (
              <>
                <div>
                  <p
                    style={{ color: 'var(--color-accent)' }}
                    className="text-[10px] tracking-[0.26em] uppercase"
                  >
                    {newsletterSec?.subtitle || 'WINTER 2026 — PRIVATE ACCESS'}
                  </p>
                  <h3 className="font-editorial text-3xl sm:text-4xl font-light mt-2 leading-tight">
                    {newsletterSec?.heading || 'Join the ENCRIPTED List'}
                  </h3>
                  <p
                    style={{ color: 'var(--color-footer-muted)' }}
                    className="text-[13px] mt-3 leading-relaxed max-w-sm"
                  >
                    {newsletterSec?.description ||
                      'Receive early access to seasonal winter capsules, archive releases, and private studio editions.'}
                  </p>
                </div>

                {subscribed ? (
                  <div className="flex items-center gap-3 py-3 px-4 border border-current/25 text-[12px] tracking-[0.14em] uppercase">
                    <Check style={{ color: 'var(--color-accent)' }} className="w-4 h-4" />
                    <span>Welcome to {state.settings.storeName} Winter 2026.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex max-w-sm">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      style={{
                        borderRadius: 'var(--radius-input) 0 0 var(--radius-input)',
                        borderColor: 'var(--color-footer-muted)',
                      }}
                      className="flex-1 bg-transparent border border-r-0 px-4 py-3 text-[13px] placeholder:opacity-65 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Subscribe to newsletter"
                      style={{
                        backgroundColor: 'var(--color-footer-text)',
                        color: 'var(--color-footer-bg)',
                        borderRadius: '0 var(--radius-button) var(--radius-button) 0',
                      }}
                      className="px-5 hover:opacity-85 transition-opacity flex items-center justify-center cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </form>
                )}
              </>
            ) : (
              <div>
                <p
                  style={{ color: 'var(--color-accent)' }}
                  className="text-[10px] tracking-[0.26em] uppercase"
                >
                  {state.settings.tagline}
                </p>
                <p
                  style={{ color: 'var(--color-footer-muted)' }}
                  className="text-[13px] mt-3 leading-relaxed max-w-sm"
                >
                  {state.settings.contactEmail} · {state.settings.contactPhone}
                </p>
              </div>
            )}
          </div>

          {/* Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h4
                style={{ color: 'var(--color-footer-text)' }}
                className="text-[10px] font-semibold tracking-[0.24em] uppercase mb-5"
              >
                SHOP
              </h4>
              <ul style={{ color: 'var(--color-footer-muted)' }} className="space-y-3 text-[13px]">
                {[...state.categories]
                  .filter((c) => c.visible)
                  .sort((a, b) => a.order - b.order)
                  .map((cat) => (
                    <li key={cat.id}>
                      <Link to={`/shop/${cat.slug}`} className="hover:text-[var(--color-footer-text)] transition-colors">
                        {cat.name.charAt(0).toUpperCase() + cat.name.slice(1).toLowerCase()}
                      </Link>
                    </li>
                  ))}
                <li>
                  <Link to="/shop?sale=true" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Winter Sale
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4
                style={{ color: 'var(--color-footer-text)' }}
                className="text-[10px] font-semibold tracking-[0.24em] uppercase mb-5"
              >
                COLLECTIONS
              </h4>
              <ul style={{ color: 'var(--color-footer-muted)' }} className="space-y-3 text-[13px]">
                <li>
                  <Link to="/collection/outerwear-edit" className="hover:text-[var(--color-footer-text)] transition-colors">
                    The Outerwear Edit
                  </Link>
                </li>
                <li>
                  <Link to="/collection/knitwear-essentials" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Knitwear Essentials
                  </Link>
                </li>
                <li>
                  <Link to="/collection/everyday-layers" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Everyday Layers
                  </Link>
                </li>
                <li>
                  <Link to="/collection/winter-accessories" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Winter Accessories
                  </Link>
                </li>
                <li>
                  <Link to="/lookbook" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Winter 2026 Lookbook
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4
                style={{ color: 'var(--color-footer-text)' }}
                className="text-[10px] font-semibold tracking-[0.24em] uppercase mb-5"
              >
                CLIENT CARE
              </h4>
              <ul style={{ color: 'var(--color-footer-muted)' }} className="space-y-3 text-[13px]">
                <li>
                  <Link to="/track-order" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Shipping & Returns
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Size & Fit Guide
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Garment Care
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openCallModal}
                    className="hover:text-[var(--color-footer-text)] transition-colors cursor-pointer"
                  >
                    Call Concierge
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openAppModal}
                    className="hover:text-[var(--color-footer-text)] transition-colors cursor-pointer"
                  >
                    Download App
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4
                style={{ color: 'var(--color-footer-text)' }}
                className="text-[10px] font-semibold tracking-[0.24em] uppercase mb-5"
              >
                THE HOUSE
              </h4>
              <ul style={{ color: 'var(--color-footer-muted)' }} className="space-y-3 text-[13px]">
                <li>
                  <Link to="/lookbook" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Atelier & Craft
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Material Traceability
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Flagship Boutiques
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-[var(--color-footer-text)] transition-colors">
                    Press & Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Editorial Footer Wordmark */}
        <div
          style={{ borderBottomColor: 'color-mix(in srgb, var(--color-footer-text) 16%, transparent)' }}
          className="py-10 sm:py-14 border-b overflow-hidden select-none"
        >
          <p className="text-center font-extrabold tracking-[0.22em] text-[clamp(2.5rem,10.5vw,9.2rem)] leading-none opacity-[0.09] uppercase">
            {state.settings.logoText || 'ENCRIPTED'}
          </p>
        </div>

        {/* Bottom Meta Bar */}
        <div
          style={{ color: 'var(--color-footer-muted)' }}
          className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] tracking-[0.14em] uppercase"
        >
          <p>{state.settings.footerCopyright || '© 2026 ENCRIPTED. Fashion That Moves With You.'}</p>
          <div className="flex items-center gap-6">
            <span>INDIA — INR (₹)</span>
            <Link to="/help" className="hover:opacity-100 transition-opacity">
              Privacy
            </Link>
            <Link to="/help" className="hover:opacity-100 transition-opacity">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
