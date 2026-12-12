import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

export const AdminPageHeader: React.FC<{
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}> = ({ eyebrow, title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#E8E6E1]">
    <div>
      <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#85817A]">
        {eyebrow}
      </p>
      <h1 className="font-editorial text-3xl sm:text-4xl font-light text-[#191919] mt-1 leading-tight">
        {title}
      </h1>
      {description && (
        <p className="text-[13px] text-[#85817A] mt-1.5 max-w-2xl">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export const AdminCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`bg-[#FFFFFF] border border-[#E8E6E1] ${className}`}>{children}</div>
);

const STATUS_STYLES: Record<string, string> = {
  Published: 'bg-[#191919] text-[#F5F4F0] border-[#191919]',
  Active: 'bg-[#191919] text-[#F5F4F0] border-[#191919]',
  Paid: 'bg-[#191919] text-[#F5F4F0] border-[#191919]',
  Delivered: 'bg-[#191919] text-[#F5F4F0] border-[#191919]',
  Approved: 'bg-[#191919] text-[#F5F4F0] border-[#191919]',
  Subscribed: 'bg-[#191919] text-[#F5F4F0] border-[#191919]',
  VIP: 'bg-[#A99B89] text-[#FFFFFF] border-[#A99B89]',
  Shipped: 'bg-[#F5F4F0] text-[#191919] border-[#191919]/30',
  Confirmed: 'bg-[#F5F4F0] text-[#191919] border-[#191919]/25',
  Processing: 'bg-[#EFECE5] text-[#191919] border-[#A99B89]/50',
  Scheduled: 'bg-[#EFECE5] text-[#191919] border-[#A99B89]/50',
  Pending: 'bg-[#F7F4EC] text-[#7A6A53] border-[#A99B89]',
  Draft: 'bg-[#F5F4F0] text-[#85817A] border-[#E8E6E1]',
  Hidden: 'bg-[#F5F4F0] text-[#85817A] border-[#E8E6E1]',
  Inactive: 'bg-[#F5F4F0] text-[#85817A] border-[#E8E6E1]',
  Ended: 'bg-[#F5F4F0] text-[#85817A] border-[#E8E6E1]',
  Archived: 'bg-[#EFECE5] text-[#85817A] border-[#E8E6E1]',
  Cancelled: 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]',
  Returned: 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]',
  Refunded: 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]',
  Failed: 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]',
  Suspended: 'bg-[#FBF2F2] text-[#8A2C2C] border-[#E5C5C5]',
  Unsubscribed: 'bg-[#F5F4F0] text-[#85817A] border-[#E8E6E1]',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls = STATUS_STYLES[status] ?? 'bg-[#F5F4F0] text-[#191919] border-[#E8E6E1]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 border text-[10px] font-medium tracking-[0.14em] uppercase whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel }) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="absolute inset-0 bg-[#171717]/60 backdrop-blur-[2px]"
        />
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          role="alertdialog"
          aria-modal="true"
          className="relative z-10 w-full max-w-md bg-[#FFFFFF] border border-[#E8E6E1] p-7 shadow-xl"
        >
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="absolute top-5 right-5 text-[#85817A] hover:text-[#191919] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A99B89]">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>CONFIRM ACTION</span>
          </div>
          <h3 className="font-editorial text-2xl text-[#191919] mt-2">{title}</h3>
          <p className="text-[13px] text-[#85817A] mt-2 leading-relaxed">{description}</p>
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 border border-[#E8E6E1] text-[11px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#333333] cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="bg-[#FFFFFF] border border-[#E8E6E1] py-16 px-6 text-center">
    <p className="font-editorial text-2xl text-[#191919]">{title}</p>
    <p className="text-[13px] text-[#85817A] mt-2 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const AccessDeniedPanel: React.FC<{ requiredRole?: string }> = ({
  requiredRole = 'Administrator',
}) => (
  <div className="bg-[#FFFFFF] border border-[#E8E6E1] p-10 max-w-xl mx-auto my-12 text-center">
    <div className="w-11 h-11 mx-auto bg-[#F5F4F0] border border-[#E8E6E1] flex items-center justify-center text-[#191919]">
      <ShieldAlert className="w-5 h-5" strokeWidth={1.6} />
    </div>
    <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A99B89] mt-4">
      RESTRICTED MODULE
    </p>
    <h2 className="font-editorial text-3xl text-[#191919] mt-2">
      Insufficient Role Permissions
    </h2>
    <p className="text-[13px] text-[#85817A] mt-2 leading-relaxed">
      Your active role does not have permission to access this module ({requiredRole} access
      required). Note: in production, all authorization checks must also be enforced on the
      backend API.
    </p>
  </div>
);
