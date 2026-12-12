import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAuthTheme } from './authTheme';
import { AuthBrandHeader } from './AuthFormPrimitives';
import '../../styles/auth.css';

interface AuthSplitLayoutProps {
  editorialImage: string;
  editorialAlt: string;
  editorialEyebrow?: string;
  editorialHeadline: string;
  editorialStatement: string;
  children: React.ReactNode;
}

export const AuthSplitLayout: React.FC<AuthSplitLayoutProps> = ({
  editorialImage,
  editorialAlt,
  editorialEyebrow = 'WINTER 2026 · PRIVATE CLIENT ATELIER',
  editorialHeadline,
  editorialStatement,
  children,
}) => {
  const { brandName, inlineVars } = useAuthTheme();

  return (
    <div
      style={{
        ...inlineVars,
        backgroundColor: 'var(--auth-bg)',
      }}
      className="auth-theme-scope min-h-screen w-full grid grid-cols-1 lg:grid-cols-12"
    >
      {/* Left Column: Editorial Winter Fashion Photography (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-[#191613] flex-col justify-between p-10 xl:p-14">
        <motion.img
          src={editorialImage}
          alt={editorialAlt}
          initial={{ opacity: 0.72, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />

        {/* Subtle editorial scrim for crisp typography legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#161310]/65 via-[#161310]/20 to-[#161310]/85"
        />

        {/* Top Brand Identity */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="text-[20px] xl:text-[22px] font-bold tracking-[0.3em] uppercase text-[#F8F5F0] hover:opacity-80 transition-opacity"
          >
            {brandName}
          </Link>
          <span className="text-[10px] tracking-[0.26em] uppercase text-[#EDE5DA]/85 border border-[#EDE5DA]/30 px-3 py-1 backdrop-blur-xs">
            PRIVATE CLIENT
          </span>
        </div>

        {/* Bottom Editorial Brand Statement */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-lg space-y-4"
        >
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#D8CCC0]">
            {editorialEyebrow}
          </p>
          <h1 className="auth-serif text-[36px] xl:text-[44px] leading-[1.1] text-[#F8F5F0]">
            {editorialHeadline}
          </h1>
          <p className="text-[13.5px] leading-relaxed text-[#EDE5DA]/85 max-w-md">
            {editorialStatement}
          </p>
          <div className="pt-3 border-t border-[#F8F5F0]/20 flex items-center gap-6 text-[10px] tracking-[0.22em] uppercase text-[#D8CCC0]">
            <span>Tailored Winter Editions</span>
            <span aria-hidden="true">·</span>
            <span>Complimentary Concierge</span>
          </div>
        </motion.div>
      </aside>

      {/* Right Column: Warm Ivory / Active Theme Form Experience */}
      <main className="lg:col-span-7 xl:col-span-6 min-h-screen flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-8 lg:px-12 xl:px-16">
        {/* Top Utility Return Bar */}
        <header className="w-full max-w-[540px] mx-auto flex items-center justify-between gap-4 pb-4 sm:pb-6">
          <Link
            to="/"
            style={{ color: 'var(--auth-heading)' }}
            className="auth-link inline-flex items-center gap-2 text-[10.5px] font-medium tracking-[0.2em] uppercase"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back to Storefront</span>
          </Link>

          <Link
            to="/shop"
            style={{ color: 'var(--auth-muted)' }}
            className="auth-link text-[10.5px] tracking-[0.2em] uppercase"
          >
            Winter 2026 Edit
          </Link>
        </header>

        {/* Centered Editorial Auth Surface */}
        <div className="flex-1 flex items-center justify-center py-2 sm:py-4">
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="auth-surface w-full max-w-[540px] overflow-hidden"
          >
            {/* Thin refined accent top border */}
            <div
              style={{ backgroundColor: 'var(--auth-primary)' }}
              className="h-[2px] w-full opacity-85"
              aria-hidden="true"
            />
            <div className="p-6 sm:p-9 lg:p-10">
              <AuthBrandHeader brandName={brandName} />
              {children}
            </div>
          </motion.section>
        </div>

        {/* Minimal Footer Line */}
        <footer className="w-full max-w-[540px] mx-auto pt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.18em] uppercase">
          <span style={{ color: 'var(--auth-muted)' }}>© 2026 {brandName}</span>
          <div className="flex items-center gap-4">
            <Link
              to="/help"
              style={{ color: 'var(--auth-muted)' }}
              className="auth-link"
            >
              Client Concierge
            </Link>
            <Link
              to="/track-order"
              style={{ color: 'var(--auth-muted)' }}
              className="auth-link"
            >
              Track Order
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
};
