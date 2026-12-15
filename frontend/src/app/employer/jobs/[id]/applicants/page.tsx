'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, Eye, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ApplicationStatusBadge } from '@/components/applications/application-status-badge';
import { useJobApplicants, useUpdateApplicationStatus } from '@/lib/applications-api';
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_TONES } from '@/lib/types';
import type { Application, ApplicationStatus } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api-client';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

const EMPLOYER_ACTIONS: { status: ApplicationStatus; label: string }[] = [
  { status: 'under_review', label: 'Move to Review' },
  { status: 'shortlisted', label: 'Shortlist' },
  { status: 'accepted', label: 'Accept' },
  { status: 'rejected', label: 'Reject' },
];

function ConfirmStatusDialog({
  applicantName,
  newStatus,
  onConfirm,
  onCancel,
  loading,
}: {
  applicantName: string;
  newStatus: ApplicationStatus;
  onConfirm: (note: string) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [note, setNote] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm font-semibold text-navy">
          {APPLICATION_STATUS_LABELS[newStatus]} — {applicantName}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Add an optional note visible in the status history.
        </p>
        <textarea
          className="mt-3 block w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
          placeholder="Optional note..."
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button
            size="sm"
            variant={newStatus === 'rejected' ? 'danger' : 'primary'}
            onClick={() => onConfirm(note)}
            loading={loading}
          >
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function JobApplicantsPage({ params }: { params: { id: string } }) {
  const { id: jobId } = params;
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<{ applicationId: string; applicantName: string; newStatus: ApplicationStatus } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, refetch } = useJobApplicants(jobId, {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(search ? { search } : {}),
    page,
    limit: 20,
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

  const applications = data?.applications ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/employer/jobs" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to My Jobs
        </Link>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-navy">Applicants</h1>
            {data?.job && <p className="mt-1 text-sm text-ink-muted">{data.job.title}</p>}
          </div>
          {pagination && <p className="text-sm text-ink-muted">{pagination.total} total applicant{pagination.total !== 1 ? 's' : ''}</p>}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <Input
            placeholder="Search by name or skill"
            className="pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="sm:w-44"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {actionError && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{actionError}</p>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <p className="text-sm font-semibold text-navy">No applicants yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            {statusFilter || search ? 'Try different filters.' : 'Applications will appear here once workers apply.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicantCard
              key={app.id}
              application={app}
              onStatusAction={(status) =>
                setConfirm({
                  applicationId: app.id,
                  applicantName: app.workerProfile.user.fullName ?? 'Applicant',
                  newStatus: status,
                })
              }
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

      {confirm && (
        <ConfirmStatusDialog
          applicantName={confirm.applicantName}
          newStatus={confirm.newStatus}
          onConfirm={(note) => void handleStatusUpdate(note)}
          onCancel={() => setConfirm(null)}
          loading={updateStatus.isPending}
        />
      )}
    </div>
  );
}

function ApplicantCard({
  application,
  onStatusAction,
}: {
  application: Application;
  onStatusAction: (status: ApplicationStatus) => void;
}) {
  const worker = application.workerProfile;
  const user = worker.user;

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-faint text-navy font-semibold">
              {user.fullName?.[0] ?? '?'}
            </div>
            <div>
              <p className="text-sm font-semibold text-navy">{user.fullName ?? 'Unknown'}</p>
              <p className="text-xs text-ink-muted">
                {worker.profession ?? 'Professional'} · {worker.experienceYears != null ? `${worker.experienceYears}+ yrs` : ''} · {user.city ?? ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ApplicationStatusBadge status={application.status} />
            <p className="text-xs text-ink-muted">Applied {timeAgo(application.appliedAt)}</p>
          </div>
        </div>

        {worker.workerSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {worker.workerSkills.slice(0, 5).map((skill) => (
              <Badge key={skill.skillName} tone="neutral">{skill.skillName}</Badge>
            ))}
            {worker.workerSkills.length > 5 && (
              <span className="text-xs text-ink-muted">+{worker.workerSkills.length - 5} more</span>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-t border-line pt-3">
          <Link href={`/employer/applications/${application.id}`}>
            <Button size="sm" variant="secondary">
              <Eye className="h-3.5 w-3.5" aria-hidden />
              View details
            </Button>
          </Link>
          {application.resumeUrl && (
            <a href={`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000'}${application.resumeUrl}`} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="ghost">
                <FileText className="h-3.5 w-3.5" aria-hidden />
                Resume
              </Button>
            </a>
          )}
          {EMPLOYER_ACTIONS.filter((a) => a.status !== application.status).map((action) => (
            <Button
              key={action.status}
              size="sm"
              variant={action.status === 'rejected' ? 'danger' : action.status === 'accepted' ? 'primary' : 'outline'}
              onClick={() => onStatusAction(action.status)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
