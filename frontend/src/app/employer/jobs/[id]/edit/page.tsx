'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Suspense } from 'react';
import { JobForm } from '@/components/jobs/job-form';
import { Button } from '@/components/ui/button';
import { JobStatusBadge } from '@/components/jobs/job-status-badge';
import { useEmployerJob, useUpdateJob, usePublishJob, useCloseJob } from '@/lib/jobs-api';
import { ApiError } from '@/lib/api-client';
import type { CreateJobInput } from '@/lib/types';

function EditJobInner({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justCreated = searchParams.get('created') === '1';

  const { data: job, isLoading } = useEmployerJob(id);
  const updateJob = useUpdateJob();
  const publishJob = usePublishJob();
  const closeJob = useCloseJob();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(justCreated);

  const handleSave = async (data: CreateJobInput & { skills: string[] }) => {
    setError(null);
    setSuccess(false);
    try {
      await updateJob.mutateAsync({ id, data });
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save changes.');
    }
  };

  const handlePublish = async () => {
    setError(null);
    try {
      await publishJob.mutateAsync(id);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not publish job.');
    }
  };

  const handleClose = async () => {
    setError(null);
    try {
      await closeJob.mutateAsync(id);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not close job.');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        <div className="h-64 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="rounded-2xl border border-line bg-white p-10 text-center">
        <p className="text-sm text-ink-muted">Job not found or you do not have permission to edit it.</p>
        <Link href="/employer/jobs" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">Back to My Jobs</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/employer/jobs" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to My Jobs
        </Link>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-navy">Edit Job</h1>
            <p className="mt-1 text-sm text-ink-muted">{job.title}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <JobStatusBadge status={job.status} />
            {job.status === 'draft' && (
              <Button size="sm" onClick={() => void handlePublish()} loading={publishJob.isPending}>
                <CheckCircle className="h-4 w-4" aria-hidden />
                Publish now
              </Button>
            )}
            {job.status === 'published' && (
              <Button size="sm" variant="secondary" onClick={() => void handleClose()} loading={closeJob.isPending}>
                Close listing
              </Button>
            )}
            <Link href={`/jobs/${job.id}`}>
              <Button size="sm" variant="ghost">Preview</Button>
            </Link>
          </div>
        </div>
      </div>

      {success && (
        <p className="rounded-xl bg-emerald-brand-faint px-4 py-3 text-sm text-emerald-brand-dark">
          {justCreated && !updateJob.isSuccess ? 'Job created as a draft. Edit details below, then publish when ready.' : 'Changes saved successfully.'}
        </p>
      )}

      <JobForm
        existingJob={job}
        onSubmit={handleSave}
        submitLabel="Save changes"
        isSubmitting={updateJob.isPending}
        error={error}
      />
    </div>
  );
}

export default function EditJobPage({ params }: { params: { id: string } }) {
  const { id } = params;
  return (
    <Suspense fallback={null}>
      <EditJobInner id={id} />
    </Suspense>
  );
}
