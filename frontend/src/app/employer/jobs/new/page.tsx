'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { JobForm } from '@/components/jobs/job-form';
import { useCreateJob } from '@/lib/jobs-api';
import { ApiError } from '@/lib/api-client';
import type { CreateJobInput } from '@/lib/types';

export default function NewJobPage() {
  const router = useRouter();
  const createJob = useCreateJob();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreateJobInput & { skills: string[] }) => {
    setError(null);
    try {
      const job = await createJob.mutateAsync(data);
      router.push(`/employer/jobs/${job.id}/edit?created=1`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the job posting. Please try again.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link href="/employer/jobs" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to My Jobs
        </Link>
        <h1 className="mt-3 text-xl font-semibold tracking-tight text-navy">Post a New Job</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Your job will be saved as a draft. You can review it before publishing.
        </p>
      </div>
      <JobForm
        onSubmit={handleSubmit}
        submitLabel="Save as Draft"
        isSubmitting={createJob.isPending}
        error={error}
      />
    </div>
  );
}
