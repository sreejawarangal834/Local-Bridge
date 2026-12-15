'use client';

import { useState } from 'react';
import { Star, MessageSquare, Flag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { StarRating, RatingBadge, RatingDistribution } from '@/components/reviews/star-rating';
import {
  useMyReputationStats,
  useMyReceivedReviews,
  useMyGivenReviews,
  useEligibleAssignments,
  useSubmitReview,
  useRespondToReview,
  useReportReview,
} from '@/lib/reviews-api';
import { REPORT_REASONS } from '@/lib/types';
import type { Review, WorkAssignment } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api-client';

function SubmitReviewForm({ assignments, role, onDone }: { assignments: WorkAssignment[]; role: 'worker' | 'employer'; onDone: () => void }) {
  const [assignmentId, setAssignmentId] = useState('');
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submit = useSubmitReview(role);

  const handleSubmit = async () => {
    if (!assignmentId || rating === 0) { setError('Select an assignment and rating.'); return; }
    setError(null);
    try {
      await submit.mutateAsync({ assignmentId, rating, reviewText: text.trim() || undefined });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit review.');
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Rate an employer</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-navy mb-1.5">Select completed work</label>
          <Select value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)}>
            <option value="">Choose assignment</option>
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.workOffer.title} — {a.job.businessProfile.businessName ?? 'Employer'}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium text-navy mb-1.5">Your rating</label>
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>
        <div>
          <label htmlFor="review-text" className="block text-sm font-medium text-navy mb-1.5">
            Feedback <span className="text-xs font-normal text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="review-text"
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Describe your experience working with this employer..."
            className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
          />
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <div className="flex gap-2">
          <Button onClick={() => void handleSubmit()} loading={submit.isPending} disabled={!assignmentId || rating === 0}>
            Submit review
          </Button>
          <Button variant="ghost" type="button" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ReviewCard({ review, showRespond, showReport }: { review: Review; showRespond?: boolean; showReport?: boolean }) {
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const respond = useRespondToReview();
  const report = useReportReview();

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-navy">{review.assignment.workOffer.title}</p>
            <p className="mt-0.5 text-xs text-ink-muted">{review.assignment.job.businessProfile.businessName ?? 'Employer'} · {timeAgo(review.createdAt)}</p>
          </div>
          <StarRating value={review.rating} readonly size="sm" />
        </div>
        {review.reviewText && <p className="text-sm leading-relaxed text-ink-muted">{review.reviewText}</p>}
        {review.response && (
          <div className="rounded-xl bg-navy-faint px-3 py-2.5 text-sm">
            <p className="text-xs font-medium text-navy mb-1">Response:</p>
            <p className="text-ink-muted">{review.response.response}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2 border-t border-line pt-2">
          {showRespond && !review.response && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-brand-dark hover:underline"
              onClick={() => setShowResponseForm((p) => !p)}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden />
              Respond
            </button>
          )}
          {showReport && !review.report && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-red-600"
              onClick={() => setShowReportForm((p) => !p)}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden />
              Report
            </button>
          )}
        </div>
        {showResponseForm && (
          <div className="space-y-2">
            <textarea
              rows={2}
              maxLength={500}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Write a brief response..."
              className="block w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
            />
            <div className="flex gap-2">
              <Button size="sm" loading={respond.isPending} onClick={() => void respond.mutateAsync({ reviewId: review.id, response: responseText }).then(() => setShowResponseForm(false))}>
                Submit response
              </Button>
              <Button size="sm" variant="ghost" type="button" onClick={() => setShowResponseForm(false)}>Cancel</Button>
            </div>
          </div>
        )}
        {showReportForm && (
          <div className="space-y-2">
            <Select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
              <option value="">Choose a reason</option>
              {REPORT_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </Select>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" loading={report.isPending} disabled={!reportReason} onClick={() => void report.mutateAsync({ reviewId: review.id, reason: reportReason }).then(() => setShowReportForm(false))}>
                Submit report
              </Button>
              <Button size="sm" variant="ghost" type="button" onClick={() => setShowReportForm(false)}>Cancel</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function WorkerReviewsPage() {
  const { data: stats } = useMyReputationStats('worker');
  const { data: received } = useMyReceivedReviews('worker');
  const { data: given } = useMyGivenReviews('worker');
  const { data: eligible } = useEligibleAssignments('worker');
  const [tab, setTab] = useState<'received' | 'given'>('received');
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">My Reviews</h1>
        {(eligible?.length ?? 0) > 0 && (
          <Button size="sm" onClick={() => setShowForm((p) => !p)}>
            <Star className="h-4 w-4" aria-hidden />
            Rate an employer
          </Button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <Card>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <p className="text-3xl font-semibold text-navy">{stats.averageRating?.toFixed(1) ?? '—'}</p>
                {stats.averageRating !== null && <StarRating value={Math.round(stats.averageRating)} readonly size="md" />}
              </div>
              <p className="text-sm text-ink-muted">{stats.totalReviews} verified {stats.totalReviews === 1 ? 'review' : 'reviews'}</p>
            </div>
            {stats.totalReviews > 0 && (
              <RatingDistribution distribution={stats.distribution} total={stats.totalReviews} />
            )}
          </CardContent>
        </Card>
      )}

      {/* Submit form */}
      {showForm && eligible && (
        <SubmitReviewForm assignments={eligible} role="worker" onDone={() => setShowForm(false)} />
      )}

      {/* Tab switch */}
      <div className="flex gap-2">
        {(['received', 'given'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${tab === t ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink-muted hover:border-navy/40 hover:text-navy'}`}
          >
            {t === 'received' ? 'Received' : 'Given'}
          </button>
        ))}
      </div>

      {/* Review list */}
      {tab === 'received' ? (
        received?.reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <p className="text-sm text-ink-muted">No reviews received yet. Complete work to earn reviews.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {received?.reviews.map((review) => (
              <ReviewCard key={review.id} review={review} showRespond showReport />
            ))}
          </div>
        )
      ) : (
        given?.reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <p className="text-sm text-ink-muted">You have not submitted any reviews yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {given?.reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
