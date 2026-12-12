import React, { useMemo, useState } from 'react';
import { Check, EyeOff, MessageSquare, Search, Star, Trash2 } from 'lucide-react';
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
import type { ProductReview } from '../types/admin';

export const AdminReviewsPage: React.FC = () => {
  const { state, updateReviewStatus, deleteReview } = useCms();
  const { can } = useAdminAuth();

  const [statusFilter, setStatusFilter] = useState<'All' | ProductReview['status']>('All');
  const [ratingFilter, setRatingFilter] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProductReview | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.reviews.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (ratingFilter > 0 && r.rating !== ratingFilter) return false;
      if (!q) return true;
      return (
        r.productName.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      );
    });
  }, [state.reviews, statusFilter, ratingFilter, query]);

  const avgRating = useMemo(() => {
    if (state.reviews.length === 0) return '0.0';
    const sum = state.reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / state.reviews.length).toFixed(1);
  }, [state.reviews]);

  if (!can('reviews:manage')) {
    return <AccessDeniedPanel requiredRole="Admin or Content Manager" />;
  }

  const startReply = (review: ProductReview) => {
    setReplyingId(review.id);
    setReplyText(review.reply ?? '');
  };

  const saveReply = (review: ProductReview) => {
    updateReviewStatus(review.id, review.status, replyText.trim());
    setReplyingId(null);
    setReplyText('');
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="BUSINESS"
        title="Client Reviews & Moderation"
        description="Approve verified garment reviews, hide inappropriate submissions, and publish official ENCRIPTED studio replies."
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            AVERAGE RATING
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">{avgRating} / 5.0</p>
          <p className="text-[11px] text-[#A99B89] mt-1">{state.reviews.length} total reviews</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            APPROVED
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">
            {state.reviews.filter((r) => r.status === 'Approved').length}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">Visible on product pages</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            PENDING MODERATION
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">
            {state.reviews.filter((r) => r.status === 'Pending').length}
          </p>
          <p className="text-[11px] text-[#A99B89] mt-1">Awaiting review</p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
            STUDIO REPLIES
          </p>
          <p className="font-editorial text-3xl text-[#191919] mt-2">
            {state.reviews.filter((r) => Boolean(r.reply)).length}
          </p>
          <p className="text-[11px] text-[#85817A] mt-1">Published responses</p>
        </AdminCard>
      </div>

      {/* Filters */}
      <AdminCard className="p-4 mb-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Approved', 'Pending', 'Hidden'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase border cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                    : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919] hover:text-[#191919]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(Number(e.target.value))}
              className="px-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919]"
            >
              <option value={0}>All Ratings</option>
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
              <option value={2}>2 Stars</option>
              <option value={1}>1 Star</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search garment, reviewer..."
                className="w-full pl-9 pr-3 py-2 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919]"
              />
            </div>
          </div>
        </div>
      </AdminCard>

      {/* Review List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No Matching Reviews"
          description="Try broadening your status or rating filters."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((rev) => (
            <AdminCard key={rev.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-0.5 text-[#191919]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#191919] text-[#191919]' : 'text-[#E8E6E1]'
                          }`}
                        />
                      ))}
                    </div>
                    <StatusBadge status={rev.status} />
                    <span className="text-[11px] text-[#85817A]">{rev.date}</span>
                  </div>

                  <h3 className="font-editorial text-xl text-[#191919] mt-2">{rev.title}</h3>
                  <p className="text-[12px] text-[#A99B89] mt-0.5">
                    {rev.productName} · Reviewed by{' '}
                    <span className="text-[#191919] font-medium">{rev.customerName}</span>
                  </p>
                  <p className="text-[13px] text-[#55524C] mt-3 leading-relaxed max-w-3xl">
                    “{rev.comment}”
                  </p>

                  {rev.reply && replyingId !== rev.id && (
                    <div className="mt-4 bg-[#FAF9F6] border-l-2 border-[#A99B89] px-4 py-3 max-w-2xl">
                      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#85817A]">
                        ENCRIPTED STUDIO REPLY
                      </p>
                      <p className="text-[12px] text-[#191919] mt-1">{rev.reply}</p>
                    </div>
                  )}

                  {replyingId === rev.id && (
                    <div className="mt-4 max-w-2xl space-y-2.5">
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write an official ENCRIPTED studio response..."
                        className="w-full p-3 bg-[#F5F4F0] border border-[#E8E6E1] text-[12px] text-[#191919] focus:outline-none focus:border-[#191919]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveReply(rev)}
                          className="px-4 py-2 bg-[#191919] text-[#F5F4F0] text-[10px] tracking-[0.18em] uppercase cursor-pointer"
                        >
                          Save Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => setReplyingId(null)}
                          className="px-4 py-2 border border-[#E8E6E1] text-[10px] tracking-[0.18em] uppercase text-[#85817A] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rev.status !== 'Approved' && (
                    <button
                      type="button"
                      onClick={() => updateReviewStatus(rev.id, 'Approved')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#191919] text-[#F5F4F0] text-[10px] tracking-[0.16em] uppercase cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  {rev.status !== 'Hidden' && (
                    <button
                      type="button"
                      onClick={() => updateReviewStatus(rev.id, 'Hidden')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[10px] tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startReply(rev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[10px] tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{rev.reply ? 'Edit Reply' : 'Reply'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(rev)}
                    className="p-2 border border-[#E8E6E1] text-[#85817A] hover:text-[#8A2C2C] hover:border-[#8A2C2C] cursor-pointer"
                    title="Delete review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Client Review?"
        description={`Permanently remove ${deleteTarget?.customerName}'s review for "${deleteTarget?.productName}"?`}
        confirmLabel="Delete Review"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteReview(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
