import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import {useToast} from '../../context/ToastContext';
import {
  deleteReviewAdmin,
  fetchAllReviewsAdmin,
  updateReviewStatusAdmin,
  type ReviewRecord,
  type ReviewStatus,
} from '../../services/adminService';
import {parseUserFacingError} from '../../services/orderService';

export function ReviewsManagerTab({onCountChange}: {onCountChange?: (pending: number) => void}) {
  const {notify} = useToast();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | ReviewStatus>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllReviewsAdmin();
      setReviews(list);
      onCountChange?.(list.filter((r) => r.status === 'pending').length);
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setLoading(false);
    }
  }, [notify, onCountChange]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === 'all') return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const handleStatus = async (id: string, status: ReviewStatus) => {
    setBusyId(id);
    try {
      await updateReviewStatusAdmin(id, status);
      setReviews((prev) => {
        const next = prev.map((r) => (r.id === id ? {...r, status} : r));
        onCountChange?.(next.filter((r) => r.status === 'pending').length);
        return next;
      });
      notify(`Review marked ${status}.`, 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteReviewAdmin(id);
      setReviews((prev) => {
        const next = prev.filter((r) => r.id !== id);
        onCountChange?.(next.filter((r) => r.status === 'pending').length);
        return next;
      });
      setConfirmDeleteId(null);
      notify('Review deleted.', 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
            Customer Reviews Moderation
          </h2>
          <p className="text-xs text-[#5E564A] mt-1">
            Only approved guest reviews appear publicly on the Reviews page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#1A1815]/15 bg-white hover:border-[#96702E] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => {
          const count =
            tab === 'all' ? reviews.length : reviews.filter((r) => r.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-[#141311] text-[#C9A45E]'
                  : 'bg-white border border-[#1A1815]/15 text-[#5E564A] hover:text-[#1A1815]'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-white border border-[#1A1815]/10 p-10 flex items-center justify-center gap-2 text-sm text-[#5E564A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
          <span>Loading reviews...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#1A1815]/10 p-12 text-center text-sm text-[#5E564A]">
          No {filter === 'all' ? '' : filter} reviews yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rev) => {
            const busy = busyId === rev.id;
            return (
              <article
                key={rev.id}
                className="bg-white border border-[#1A1815]/10 p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#1A1815]">{rev.authorName}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[#5E564A]">
                      <div className="flex items-center gap-0.5 text-[#C9A45E]">
                        {Array.from({length: 5}).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5"
                            fill={idx < rev.rating ? 'currentColor' : 'none'}
                          />
                        ))}
                      </div>
                      <span>·</span>
                      <span className="capitalize">{rev.visitType.replace('_', ' ')}</span>
                      <span>·</span>
                      <span>{rev.createdAtLabel}</span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold uppercase ${
                      rev.status === 'approved'
                        ? 'text-[#2D6A4F]'
                        : rev.status === 'rejected'
                          ? 'text-[#8C3F2B]'
                          : 'text-[#96702E]'
                    }`}
                  >
                    {rev.status}
                  </span>
                </div>

                <p className="text-sm text-[#1A1815] leading-relaxed">{rev.comment}</p>

                <div className="pt-3 border-t border-[#1A1815]/10 flex flex-wrap items-center gap-2">
                  {rev.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatus(rev.id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#2D6A4F] text-white cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  {rev.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatus(rev.id, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border border-[#8C3F2B]/35 text-[#8C3F2B] hover:bg-[#8C3F2B] hover:text-white cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}
                  {confirmDeleteId === rev.id ? (
                    <div className="flex items-center gap-1.5 ms-auto text-xs">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDelete(rev.id)}
                        className="px-2.5 py-1 bg-[#8C3F2B] text-white font-semibold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 border border-[#1A1815]/20 text-[#5E564A] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rev.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#8C3F2B] hover:underline cursor-pointer ms-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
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
}
