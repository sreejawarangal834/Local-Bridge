'use client';

import { useState } from 'react';
import { Briefcase, MapPin, Calendar, PlayCircle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWorkerAssignments, useStartAssignment, useWorkerCompleteAssignment } from '@/lib/messaging-api';
import { ASSIGNMENT_STATUS_LABELS, ASSIGNMENT_STATUS_TONES, WAGE_TYPE_LABELS } from '@/lib/types';
import type { WorkAssignment } from '@/lib/types';
import { ApiError } from '@/lib/api-client';

function ConfirmDialog({ msg, onConfirm, onCancel, loading }: { msg: string; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm text-navy">{msg}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button size="sm" onClick={onConfirm} loading={loading}>Confirm</Button>
        </div>
      </div>
    </div>
  );
}

export default function WorkerAssignmentsPage() {
  const { data: assignments, isLoading } = useWorkerAssignments();
  const startAssignment = useStartAssignment();
  const completeAssignment = useWorkerCompleteAssignment();
  const [confirm, setConfirm] = useState<{ id: string; action: 'start' | 'complete' } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async () => {
    if (!confirm) return;
    setError(null);
    try {
      if (confirm.action === 'start') await startAssignment.mutateAsync(confirm.id);
      else await completeAssignment.mutateAsync(confirm.id);
      setConfirm(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Action failed.');
      setConfirm(null);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight text-navy">My Work</h1>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />)}</div>
      ) : !assignments || assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No work assignments yet</p>
          <p className="mt-1 text-sm text-ink-muted">Accept a work offer to get your first assignment.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <AssignmentCard
              key={a.id}
              assignment={a}
              onStart={() => setConfirm({ id: a.id, action: 'start' })}
              onComplete={() => setConfirm({ id: a.id, action: 'complete' })}
            />
          ))}
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          msg={confirm.action === 'start' ? 'Mark this work as started?' : 'Mark this work as completed?'}
          onConfirm={() => void handleAction()}
          onCancel={() => setConfirm(null)}
          loading={startAssignment.isPending || completeAssignment.isPending}
        />
      )}
    </div>
  );
}

function AssignmentCard({ assignment, onStart, onComplete }: { assignment: WorkAssignment; onStart: () => void; onComplete: () => void }) {
  const start = new Date(assignment.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-navy">{assignment.workOffer.title}</h2>
            <p className="mt-0.5 text-sm text-ink-muted">{assignment.job.businessProfile.businessName ?? 'Employer'} · {assignment.job.title}</p>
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
        {assignment.status === 'confirmed' && (
          <div className="flex border-t border-line pt-3">
            <Button size="sm" onClick={onStart}>
              <PlayCircle className="h-4 w-4" aria-hidden />
              Start work
            </Button>
          </div>
        )}
        {assignment.status === 'in_progress' && (
          <div className="flex border-t border-line pt-3">
            <Button size="sm" variant="secondary" onClick={onComplete}>
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              Mark completed
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
