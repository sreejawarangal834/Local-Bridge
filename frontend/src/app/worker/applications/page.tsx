'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, Eye, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { ApplicationStatusBadge } from '@/components/applications/application-status-badge';
import { useMyApplications, useWithdrawApplication } from '@/lib/applications-api';
import { timeAgo } from '@/lib/utils';
import type { Application } from '@/lib/types';
import { ApiError } from '@/lib/api-client';

function ConfirmDialog({ message, onConfirm, onCancel, loading }: {
  message: string; onConfirm: () => void; onCancel: () => void; loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm text-navy">{message}</p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>Withdraw</Button>
        </div>
      </div>
    </div>
  );
}

export default function MyApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading } = useMyApplications({
    ...(statusFilter ? { status: statusFilter } : {}),
    page,
    limit: 15,
  });

  const withdraw = useWithdrawApplication();

  const handleWithdraw = async () => {
    if (!confirmId) return;
    setActionError(null);
    try {
      await withdraw.mutateAsync(confirmId);
      setConfirmId(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not withdraw application.');
      setConfirmId(null);
    }
  };

  const applications = data?.applications ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">My Applications</h1>
        <div className="flex items-center gap-2">
          <label htmlFor="app-status-filter" className="sr-only">Filter by status</label>
          <Select
            id="app-status-filter"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="h-9 py-0 text-sm"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="withdrawn">Withdrawn</option>
          </Select>
        </div>
      </div>

      {actionError && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{actionError}</p>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">
            {statusFilter ? 'No applications match this filter' : 'No applications yet'}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {statusFilter
              ? 'Try a different status filter.'
              : 'Browse jobs and apply to get started.'}
          </p>
          {!statusFilter && (
            <Link href="/jobs" className="mt-4 inline-block">
              <Button size="sm">Browse jobs</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onWithdraw={() => setConfirmId(app.id)}
            />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-ink-muted">Page {page} of {pagination.totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      {confirmId && (
        <ConfirmDialog
          message="Withdraw this application? You can reapply later if the job is still open."
          onConfirm={() => void handleWithdraw()}
          onCancel={() => setConfirmId(null)}
          loading={withdraw.isPending}
        />
      )}
    </div>
  );
}

function ApplicationCard({ application, onWithdraw }: { application: Application; onWithdraw: () => void }) {
  const canWithdraw = ['pending', 'under_review'].includes(application.status);

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-navy">{application.job.title}</p>
            <ApplicationStatusBadge status={application.status} />
          </div>
          <p className="mt-0.5 text-sm text-ink-muted">
            {application.job.businessProfile.businessName ?? 'Employer'}
          </p>
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-ink-muted">
            <span>{application.job.city}, {application.job.state}</span>
            <span>{application.job.employmentType}</span>
            <span>Applied {timeAgo(application.appliedAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link href={`/worker/applications/${application.id}`}>
            <Button size="sm" variant="secondary">
              <Eye className="h-3.5 w-3.5" aria-hidden />
              View
            </Button>
          </Link>
          <Link href={`/jobs/${application.jobId}`}>
            <Button size="sm" variant="ghost">Job</Button>
          </Link>
          {canWithdraw && (
            <button
              type="button"
              onClick={onWithdraw}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600"
              aria-label="Withdraw application"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
