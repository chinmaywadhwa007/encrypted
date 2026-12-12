import React, { useMemo, useState } from 'react';
import { Download, Mail, Plus, Search } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from '../components/AdminUI';

export const AdminNewsletterPage: React.FC = () => {
  const { state, addSubscriber, toggleSubscriberStatus, notifyAdmin } = useCms();
  const { can } = useAdminAuth();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Subscribed' | 'Unsubscribed'>('All');
  const [newEmail, setNewEmail] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.subscribers.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (!q) return true;
      return s.email.toLowerCase().includes(q) || s.source.toLowerCase().includes(q);
    });
  }, [state.subscribers, statusFilter, query]);

  if (!can('newsletter:manage')) {
    return <AccessDeniedPanel requiredRole="Admin or Content Manager" />;
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      notifyAdmin('Please enter a valid email address', 'error');
      return;
    }
    addSubscriber(cleaned, 'Admin Manual Entry');
    notifyAdmin(`Added ${cleaned} to Private Dispatch list`);
    setNewEmail('');
  };

  const exportCsv = () => {
    const rows = [
      ['Email', 'Subscribed Date', 'Source', 'Status'],
      ...filtered.map((s) => [s.email, s.subscribedAt, `"${s.source}"`, s.status]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'encripted-newsletter-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
    notifyAdmin(`Exported ${filtered.length} subscriber(s) to CSV`);
  };

  const activeCount = state.subscribers.filter((s) => s.status === 'Subscribed').length;

  return (
    <div>
      <AdminPageHeader
        eyebrow="BUSINESS"
        title="Newsletter Subscribers"
        description="Live audience list automatically synced with the ENCRIPTED storefront footer Private Dispatch signup form."
        actions={
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        }
      />

      {/* Metrics + Quick Add */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            ACTIVE SUBSCRIBERS
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">{activeCount}</p>
          <p className="text-[11px] text-[#85817A] mt-1">
            Of {state.subscribers.length} total contacts
          </p>
        </AdminCard>
        <AdminCard className="p-5 lg:col-span-2">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A] mb-2.5">
            ADD VIP CONTACT MANUALLY
          </p>
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Mail className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F5F4F0] border border-[#E8E6E1] text-[13px] text-[#191919] focus:outline-none focus:border-[#191919]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Subscriber</span>
            </button>
          </form>
        </AdminCard>
      </div>

      {/* Filters */}
      <AdminCard className="p-4 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(['All', 'Subscribed', 'Unsubscribed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase border cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                    : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search email or source..."
              className="w-full pl-9 pr-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919]"
            />
          </div>
        </div>
      </AdminCard>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Subscribers Match"
          description="Try clearing your search filter or add a new subscriber above."
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E6E1] bg-[#FAF9F6] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                  <th className="py-3.5 px-5">Email Address</th>
                  <th className="py-3.5 px-4">Acquisition Source</th>
                  <th className="py-3.5 px-4">Subscribed Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E1] text-[13px]">
                {filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3.5 px-5 font-medium text-[#191919]">{sub.email}</td>
                    <td className="py-3.5 px-4 text-[#85817A]">{sub.source}</td>
                    <td className="py-3.5 px-4 text-[#85817A]">{sub.subscribedAt}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={sub.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSubscriberStatus(sub.id)}
                        className="px-3 py-1.5 border border-[#E8E6E1] text-[10px] tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                      >
                        {sub.status === 'Subscribed' ? 'Unsubscribe' : 'Re-subscribe'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
};
