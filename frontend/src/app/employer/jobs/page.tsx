'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PlusCircle, Pencil, Eye, Trash2, CheckCircle, XCircle, Briefcase } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { JobStatusBadge } from '@/components/jobs/job-status-badge';
import {
  useEmployerJobs,
  usePublishJob,
  useCloseJob,
  useDeleteJob,
} from '@/lib/jobs-api';
import { formatSalary, timeAgo, cn } from '@/lib/utils';
import type { Job } from '@/lib/types';
import { ApiError } from '@/lib/api-client';

function ConfirmDialog({
  message,
  onConfirm,
  onCancel,
  loading,
  danger,
}: {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
  danger?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm text-navy">{message}</p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            size="sm"
            onClick={onConfirm}
            loading={loading}
          >
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function EmployerJobsPage() {
  const { data: jobs, isLoading } = useEmployerJobs();
  const publishJob = usePublishJob();
  const closeJob = useCloseJob();
  const deleteJob = useDeleteJob();

  const [confirm, setConfirm] = useState<null | {
    type: 'publish' | 'close' | 'delete';
    jobId: string;
    title: string;
  }>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!confirm) return;
    setActionError(null);
    try {
      if (confirm.type === 'publish') await publishJob.mutateAsync(confirm.jobId);
      if (confirm.type === 'close') await closeJob.mutateAsync(confirm.jobId);
      if (confirm.type === 'delete') await deleteJob.mutateAsync(confirm.jobId);
      setConfirm(null);
    } catch (error) {
      setActionError(error instanceof ApiError ? error.message : 'Action failed. Please try again.');
    }
  };

  const isPending = publishJob.isPending || closeJob.isPending || deleteJob.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">My Jobs</h1>
        <Link href="/employer/jobs/new">
          <Button size="sm">
            <PlusCircle className="h-4 w-4" aria-hidden />
            Post a Job
          </Button>
        </Link>
      </div>

      {actionError && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{actionError}</p>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          ))}
        </div>
      ) : !jobs || jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No jobs posted yet</p>
          <p className="mt-1 text-sm text-ink-muted">Create your first job posting to start receiving applications.</p>
          <Link href="/employer/jobs/new" className="mt-4 inline-block">
            <Button size="sm"><PlusCircle className="h-4 w-4" aria-hidden />Post a Job</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <JobRow
              key={job.id}
              job={job}
              onPublish={() => setConfirm({ type: 'publish', jobId: job.id, title: job.title })}
              onClose={() => setConfirm({ type: 'close', jobId: job.id, title: job.title })}
              onDelete={() => setConfirm({ type: 'delete', jobId: job.id, title: job.title })}
            />
          ))}
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          message={
            confirm.type === 'delete'
              ? `Permanently delete "${confirm.title}"? This cannot be undone.`
              : confirm.type === 'publish'
              ? `Publish "${confirm.title}"? It will be visible to all workers.`
              : `Close "${confirm.title}"? Workers will no longer see this listing.`
          }
          onConfirm={() => void handleConfirm()}
          onCancel={() => { setConfirm(null); setActionError(null); }}
          loading={isPending}
          danger={confirm.type === 'delete'}
        />
      )}
    </div>
  );
}

function JobRow({
  job,
  onPublish,
  onClose,
  onDelete,
}: {
  job: Job;
  onPublish: () => void;
  onClose: () => void;
  onDelete: () => void;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-navy">{job.title}</p>
            <JobStatusBadge status={job.status} />
          </div>
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-ink-muted">
            <span>{job.city}{job.area ? `, ${job.area}` : ''}</span>
            <span>{job.employmentType}</span>
            {(job.salaryMin || job.salaryMax) && (
              <span className="text-emerald-brand-dark font-medium">
                {formatSalary(job.salaryMin ?? 0, job.salaryMax ?? 0)}
              </span>
            )}
            <span>Posted {timeAgo(job.createdAt)}</span>
            <span>{job.vacancies} {job.vacancies === 1 ? 'vacancy' : 'vacancies'}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {job.status === 'draft' && (
            <Button size="sm" variant="secondary" onClick={onPublish}>
              <CheckCircle className="h-3.5 w-3.5" aria-hidden />
              Publish
            </Button>
          )}
          {job.status === 'published' && (
            <Button size="sm" variant="secondary" onClick={onClose}>
              <XCircle className="h-3.5 w-3.5" aria-hidden />
              Close
            </Button>
          )}
          <Link href={`/employer/jobs/${job.id}/edit`}>
            <Button size="sm" variant="outline">
              <Pencil className="h-3.5 w-3.5" aria-hidden />
              Edit
            </Button>
          </Link>
          <Link href={`/jobs/${job.id}`}>
            <Button size="sm" variant="ghost">
              <Eye className="h-3.5 w-3.5" aria-hidden />
              Preview
            </Button>
          </Link>
          <button
            type="button"
            onClick={onDelete}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600"
            aria-label={`Delete ${job.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
