'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Eye, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ApplicationStatusBadge } from '@/components/applications/application-status-badge';
import { useEmployerApplications, useEmployerApplicationStats, useUpdateApplicationStatus } from '@/lib/applications-api';
import type { Application, ApplicationStatus } from '@/lib/types';
import { APPLICATION_STATUS_LABELS } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api-client';

const EMPLOYER_ACTIONS: { status: ApplicationStatus; label: string }[] = [
  { status: 'under_review', label: 'Review' },
  { status: 'shortlisted', label: 'Shortlist' },
  { status: 'accepted', label: 'Accept' },
  { status: 'rejected', label: 'Reject' },
];

function ConfirmDialog({ applicantName, newStatus, onConfirm, onCancel, loading }: {
  applicantName: string; newStatus: ApplicationStatus;
  onConfirm: (note: string) => void; onCancel: () => void; loading: boolean;
}) {
  const [note, setNote] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm font-semibold text-navy">{APPLICATION_STATUS_LABELS[newStatus]} — {applicantName}</p>
        <textarea
          className="mt-3 block w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
          placeholder="Optional note..." rows={2} maxLength={500}
          value={note} onChange={(e) => setNote(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button size="sm" variant={newStatus === 'rejected' ? 'danger' : 'primary'} onClick={() => onConfirm(note)} loading={loading}>Confirm</Button>
        </div>
      </div>
    </div>
  );
}

export default function EmployerApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<{ applicationId: string; applicantName: string; newStatus: ApplicationStatus } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: statsData } = useEmployerApplicationStats();
  const { data, isLoading, refetch } = useEmployerApplications({
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(search ? { search } : {}),
    page, limit: 20,
  });

  const updateStatus = useUpdateApplicationStatus();

  const handleStatusUpdate = async (note: string) => {
    if (!confirm) return;
    setActionError(null);
    try {
      await updateStatus.mutateAsync({ id: confirm.applicationId, status: confirm.newStatus, note: note || undefined });
      setConfirm(null);
      void refetch();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not update status.');
      setConfirm(null);
    }
  };

  const stats = statsData;
  const applications = data?.applications ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight text-navy">All Applications</h1>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total', value: stats.total, key: '' },
            { label: 'Pending', value: stats.pending, key: 'pending' },
            { label: 'Under Review', value: stats.under_review, key: 'under_review' },
            { label: 'Shortlisted', value: stats.shortlisted, key: 'shortlisted' },
            { label: 'Accepted', value: stats.accepted, key: 'accepted' },
            { label: 'Rejected', value: stats.rejected, key: 'rejected' },
          ].map(({ label, value, key }) => (
            <button
              key={label}
              type="button"
              onClick={() => { setStatusFilter(key); setPage(1); }}
              className={`rounded-2xl border p-4 text-left shadow-card transition-all hover:-translate-y-0.5 ${statusFilter === key ? 'border-navy bg-navy text-white' : 'border-line bg-white'}`}
            >
              <p className={`text-2xl font-semibold ${statusFilter === key ? 'text-white' : 'text-navy'}`}>{value}</p>
              <p className={`text-xs mt-0.5 ${statusFilter === key ? 'text-white/70' : 'text-ink-muted'}`}>{label}</p>
            </button>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <Input placeholder="Search by name or skill" className="pl-9" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="sm:w-44">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </Select>
      </div>

      {actionError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{actionError}</p>}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />)}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <p className="text-sm font-semibold text-navy">No applications found</p>
          <p className="mt-1 text-sm text-ink-muted">{statusFilter || search ? 'Try different filters.' : 'Applications will appear here once workers apply to your jobs.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicantRow key={app.id} application={app}
              onStatusAction={(status) => setConfirm({ applicationId: app.id, applicantName: app.workerProfile.user.fullName ?? 'Applicant', newStatus: status })} />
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

      {confirm && (
        <ConfirmDialog applicantName={confirm.applicantName} newStatus={confirm.newStatus}
          onConfirm={(note) => void handleStatusUpdate(note)} onCancel={() => setConfirm(null)} loading={updateStatus.isPending} />
      )}
    </div>
  );
}

function ApplicantRow({ application, onStatusAction }: { application: Application; onStatusAction: (s: ApplicationStatus) => void }) {
  const worker = application.workerProfile;
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-navy">{worker.user.fullName ?? 'Applicant'}</p>
            <ApplicationStatusBadge status={application.status} />
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            {application.job.title} · {application.job.businessProfile.businessName ?? 'Your business'} · {timeAgo(application.appliedAt)}
          </p>
          {worker.workerSkills.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {worker.workerSkills.slice(0, 4).map((s) => <Badge key={s.skillName} tone="neutral">{s.skillName}</Badge>)}
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href={`/employer/applications/${application.id}`}>
            <Button size="sm" variant="secondary"><Eye className="h-3.5 w-3.5" aria-hidden />Details</Button>
          </Link>
          {EMPLOYER_ACTIONS.filter((a) => a.status !== application.status && application.status !== 'withdrawn').map((action) => (
            <Button key={action.status} size="sm"
              variant={action.status === 'rejected' ? 'danger' : action.status === 'accepted' ? 'primary' : 'outline'}
              onClick={() => onStatusAction(action.status)}>{action.label}</Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
