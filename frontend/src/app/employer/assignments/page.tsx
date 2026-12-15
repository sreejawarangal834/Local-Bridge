'use client';

import { useState } from 'react';
import { Briefcase, MapPin, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useEmployerAssignments, useEmployerCompleteAssignment, useEmployerCancelAssignment } from '@/lib/messaging-api';
import { ASSIGNMENT_STATUS_LABELS, ASSIGNMENT_STATUS_TONES, WAGE_TYPE_LABELS } from '@/lib/types';
import type { WorkAssignment } from '@/lib/types';
import { ApiError } from '@/lib/api-client';

function ConfirmDialog({ msg, confirmLabel, onConfirm, onCancel, loading, danger }: {
  msg: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void; loading: boolean; danger?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm text-navy">{msg}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button size="sm" variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export default function EmployerAssignmentsPage() {
  const { data: assignments, isLoading } = useEmployerAssignments();
  const complete = useEmployerCompleteAssignment();
  const cancel = useEmployerCancelAssignment();
  const [confirm, setConfirm] = useState<{ id: string; action: 'complete' | 'cancel' } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async () => {
    if (!confirm) return;
    setError(null);
    try {
      if (confirm.action === 'complete') await complete.mutateAsync({ id: confirm.id });
      else await cancel.mutateAsync({ id: confirm.id });
      setConfirm(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Action failed.');
      setConfirm(null);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight text-navy">Work Assignments</h1>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />)}</div>
      ) : !assignments || assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No work assignments yet</p>
          <p className="mt-1 text-sm text-ink-muted">Send a work offer and once accepted, the assignment will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <AssignmentCard
              key={a.id}
              assignment={a}
              onComplete={() => setConfirm({ id: a.id, action: 'complete' })}
              onCancel={() => setConfirm({ id: a.id, action: 'cancel' })}
            />
          ))}
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          msg={confirm.action === 'complete' ? 'Confirm that this work is completed?' : 'Cancel this assignment? The worker will be notified.'}
          confirmLabel={confirm.action === 'complete' ? 'Mark completed' : 'Cancel assignment'}
          onConfirm={() => void handleAction()}
          onCancel={() => setConfirm(null)}
          loading={complete.isPending || cancel.isPending}
          danger={confirm.action === 'cancel'}
        />
      )}
    </div>
  );
}

function AssignmentCard({ assignment, onComplete, onCancel }: { assignment: WorkAssignment; onComplete: () => void; onCancel: () => void }) {
  const start = new Date(assignment.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-navy">{assignment.workOffer.title}</h2>
            <p className="mt-0.5 text-sm text-ink-muted">{assignment.job.title}</p>
          </div>
          <Badge tone={ASSIGNMENT_STATUS_TONES[assignment.status]}>{ASSIGNMENT_STATUS_LABELS[assignment.status]}</Badge>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 text-sm text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="font-medium text-emerald-brand-dark">₹{assignment.agreedWage}</span>
            <span>· {WAGE_TYPE_LABELS[assignment.wageType as keyof typeof WAGE_TYPE_LABELS]}</span>
          </div>
          <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden />{assignment.workLocation}</div>
          <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{start}</div>
        </div>
        {assignment.completionNotes && (
          <p className="rounded-xl bg-emerald-brand-faint px-3 py-2 text-xs text-emerald-brand-dark">{assignment.completionNotes}</p>
        )}
        {['confirmed', 'in_progress'].includes(assignment.status) && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <Button size="sm" variant="secondary" onClick={onComplete}>
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              Confirm completed
            </Button>
            <Button size="sm" variant="danger" onClick={onCancel}>
              <XCircle className="h-4 w-4" aria-hidden />
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
