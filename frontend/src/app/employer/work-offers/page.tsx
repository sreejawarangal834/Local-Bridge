'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Briefcase, MapPin, Calendar, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useEmployerOffers, useCreateOffer, useCancelOffer } from '@/lib/messaging-api';
import { useEmployerApplications } from '@/lib/applications-api';
import { WAGE_TYPE_LABELS, WORK_OFFER_STATUS_LABELS, WORK_OFFER_STATUS_TONES } from '@/lib/types';
import type { WorkOffer } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api-client';

const WAGE_TYPES = ['DAILY', 'HOURLY', 'WEEKLY', 'MONTHLY', 'FIXED'] as const;

function ConfirmDialog({ msg, onConfirm, onCancel, loading }: { msg: string; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm text-navy">{msg}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button size="sm" variant="danger" onClick={onConfirm} loading={loading}>Confirm cancel</Button>
        </div>
      </div>
    </div>
  );
}

export default function EmployerWorkOffersPage() {
  const { data: offers, isLoading } = useEmployerOffers();
  const { data: appData } = useEmployerApplications({ limit: 100 });
  const createOffer = useCreateOffer();
  const cancelOffer = useCancelOffer();

  const [showForm, setShowForm] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    applicationId: '',
    title: '',
    description: '',
    proposedWage: '',
    wageType: 'DAILY',
    workLocation: '',
    workDate: '',
    workEndDate: '',
    workHours: '',
    additionalInstructions: '',
  });

  const applicants = appData?.applications?.filter((a) => !['withdrawn', 'rejected'].includes(a.status)) ?? [];

  const handleCreate = async () => {
    setFormError(null);
    if (!form.applicationId || !form.title || !form.description || !form.proposedWage || !form.workLocation || !form.workDate) {
      setFormError('Please fill in all required fields.');
      return;
    }
    try {
      await createOffer.mutateAsync({
        applicationId: form.applicationId,
        title: form.title.trim(),
        description: form.description.trim(),
        proposedWage: parseFloat(form.proposedWage),
        wageType: form.wageType,
        workLocation: form.workLocation.trim(),
        workDate: new Date(form.workDate).toISOString(),
        workEndDate: form.workEndDate ? new Date(form.workEndDate).toISOString() : undefined,
        workHours: form.workHours ? parseFloat(form.workHours) : undefined,
        additionalInstructions: form.additionalInstructions.trim() || undefined,
      });
      setShowForm(false);
      setForm({ applicationId: '', title: '', description: '', proposedWage: '', wageType: 'DAILY', workLocation: '', workDate: '', workEndDate: '', workHours: '', additionalInstructions: '' });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not create offer.');
    }
  };

  const handleCancel = async () => {
    if (!confirmCancelId) return;
    setError(null);
    try {
      await cancelOffer.mutateAsync(confirmCancelId);
      setConfirmCancelId(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not cancel offer.');
      setConfirmCancelId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Work Offers</h1>
        <Button size="sm" onClick={() => setShowForm((p) => !p)}>
          <Plus className="h-4 w-4" aria-hidden />
          Send Offer
        </Button>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Send a work offer</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Select applicant" htmlFor="offer-app" className="sm:col-span-2">
              <Select id="offer-app" value={form.applicationId} onChange={(e) => setForm((f) => ({ ...f, applicationId: e.target.value }))}>
                <option value="">Choose an applicant</option>
                {applicants.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.workerProfile.user.fullName ?? 'Applicant'} — {a.job.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Work title" htmlFor="offer-title" className="sm:col-span-2">
              <Input id="offer-title" placeholder="e.g. Residential Wiring — 3 days" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Description" htmlFor="offer-desc" className="sm:col-span-2">
              <textarea id="offer-desc" rows={3} placeholder="Describe the work in detail..." className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </Field>
            <Field label="Wage amount (₹)" htmlFor="offer-wage">
              <Input id="offer-wage" type="number" inputMode="numeric" min={0} placeholder="e.g. 800" value={form.proposedWage} onChange={(e) => setForm((f) => ({ ...f, proposedWage: e.target.value }))} />
            </Field>
            <Field label="Wage type" htmlFor="offer-wage-type">
              <Select id="offer-wage-type" value={form.wageType} onChange={(e) => setForm((f) => ({ ...f, wageType: e.target.value }))}>
                {WAGE_TYPES.map((t) => <option key={t} value={t}>{WAGE_TYPE_LABELS[t]}</option>)}
              </Select>
            </Field>
            <Field label="Work location" htmlFor="offer-location" className="sm:col-span-2">
              <Input id="offer-location" placeholder="e.g. Ameerpet, Hyderabad" value={form.workLocation} onChange={(e) => setForm((f) => ({ ...f, workLocation: e.target.value }))} />
            </Field>
            <Field label="Work start date" htmlFor="offer-date">
              <Input id="offer-date" type="datetime-local" value={form.workDate} onChange={(e) => setForm((f) => ({ ...f, workDate: e.target.value }))} />
            </Field>
            <Field label="Work end date" htmlFor="offer-end-date" optional>
              <Input id="offer-end-date" type="datetime-local" value={form.workEndDate} onChange={(e) => setForm((f) => ({ ...f, workEndDate: e.target.value }))} />
            </Field>
            <Field label="Daily hours" htmlFor="offer-hours" optional>
              <Input id="offer-hours" type="number" min={0} max={24} placeholder="e.g. 8" value={form.workHours} onChange={(e) => setForm((f) => ({ ...f, workHours: e.target.value }))} />
            </Field>
            <Field label="Additional instructions" htmlFor="offer-instructions" optional>
              <Input id="offer-instructions" placeholder="e.g. Bring your own tools" value={form.additionalInstructions} onChange={(e) => setForm((f) => ({ ...f, additionalInstructions: e.target.value }))} />
            </Field>
            {formError && <p className="sm:col-span-2 text-sm text-red-600" role="alert">{formError}</p>}
            <div className="sm:col-span-2 flex gap-2">
              <Button onClick={() => void handleCreate()} loading={createOffer.isPending}>Send offer</Button>
              <Button variant="ghost" type="button" onClick={() => { setShowForm(false); setFormError(null); }}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />)}</div>
      ) : !offers || offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No work offers sent yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => (
            <OfferRow key={offer.id} offer={offer} onCancel={() => setConfirmCancelId(offer.id)} />
          ))}
        </div>
      )}

      {confirmCancelId && (
        <ConfirmDialog
          msg="Cancel this work offer? The worker will be notified."
          onConfirm={() => void handleCancel()}
          onCancel={() => setConfirmCancelId(null)}
          loading={cancelOffer.isPending}
        />
      )}
    </div>
  );
}

function OfferRow({ offer, onCancel }: { offer: WorkOffer; onCancel: () => void }) {
  const workDate = new Date(offer.workDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-navy">{offer.title}</p>
            <Badge tone={WORK_OFFER_STATUS_TONES[offer.status]}>{WORK_OFFER_STATUS_LABELS[offer.status]}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-ink-muted">{offer.application.workerProfile.user.fullName ?? 'Applicant'}</p>
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-ink-muted">
            <span className="font-medium text-emerald-brand-dark">₹{offer.proposedWage} {WAGE_TYPE_LABELS[offer.wageType]}</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{offer.workLocation}</span>
            <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{workDate}</span>
            <span>Sent {timeAgo(offer.createdAt)}</span>
          </div>
        </div>
        {offer.status === 'pending' && (
          <button type="button" onClick={onCancel} className="shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600" aria-label="Cancel offer">
            <XCircle className="h-4 w-4" />
          </button>
        )}
      </CardContent>
    </Card>
  );
}
