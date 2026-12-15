'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, IndianRupee, MapPin, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWorkerOffers, useRespondToOffer } from '@/lib/messaging-api';
import { WAGE_TYPE_LABELS, WORK_OFFER_STATUS_LABELS, WORK_OFFER_STATUS_TONES } from '@/lib/types';
import type { WorkOffer } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api-client';

function ConfirmDialog({ title, onConfirm, onCancel, loading }: {
  title: string; onConfirm: () => void; onCancel: () => void; loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm text-navy">{title}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button size="sm" onClick={onConfirm} loading={loading}>Confirm</Button>
        </div>
      </div>
    </div>
  );
}

export default function WorkerOffersPage() {
  const { data: offers, isLoading } = useWorkerOffers();
  const respond = useRespondToOffer();
  const [confirm, setConfirm] = useState<{ offerId: string; response: 'accepted' | 'declined' } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRespond = async () => {
    if (!confirm) return;
    setError(null);
    try {
      await respond.mutateAsync({ id: confirm.offerId, response: confirm.response });
      setConfirm(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not respond to offer.');
      setConfirm(null);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight text-navy">Work Offers</h1>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />)}</div>
      ) : !offers || offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No work offers yet</p>
          <p className="mt-1 text-sm text-ink-muted">When an employer sends you a work offer, it will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onAccept={() => setConfirm({ offerId: offer.id, response: 'accepted' })}
              onDecline={() => setConfirm({ offerId: offer.id, response: 'declined' })}
            />
          ))}
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.response === 'accepted'
            ? 'Accept this work offer? A work assignment will be created.'
            : 'Decline this work offer?'}
          onConfirm={() => void handleRespond()}
          onCancel={() => setConfirm(null)}
          loading={respond.isPending}
        />
      )}
    </div>
  );
}

function OfferCard({ offer, onAccept, onDecline }: { offer: WorkOffer; onAccept: () => void; onDecline: () => void }) {
  const workDate = new Date(offer.workDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-navy">{offer.title}</h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              {offer.application.job.businessProfile.businessName ?? 'Employer'} · {offer.application.job.title}
            </p>
          </div>
          <Badge tone={WORK_OFFER_STATUS_TONES[offer.status]}>
            {WORK_OFFER_STATUS_LABELS[offer.status]}
          </Badge>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 text-sm text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="font-medium text-emerald-brand-dark">₹{offer.proposedWage}</span>
            <span>· {WAGE_TYPE_LABELS[offer.wageType]}</span>
          </div>
          <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden />{offer.workLocation}</div>
          <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{workDate}</div>
          {offer.workHours && <div>{offer.workHours} hrs/day</div>}
        </div>
        {offer.description && <p className="text-sm leading-relaxed text-ink-muted">{offer.description}</p>}
        {offer.additionalInstructions && (
          <p className="rounded-xl bg-navy-faint px-3 py-2 text-xs text-ink-muted">{offer.additionalInstructions}</p>
        )}
        {offer.status === 'pending' && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <Button size="sm" onClick={onAccept}>
              <CheckCircle className="h-4 w-4" aria-hidden />
              Accept offer
            </Button>
            <Button size="sm" variant="secondary" onClick={onDecline}>
              <XCircle className="h-4 w-4" aria-hidden />
              Decline
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
