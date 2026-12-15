'use client';

import Link from 'next/link';
import { ArrowLeft, Pencil, MapPin, Briefcase, IndianRupee, Calendar, Users, GraduationCap, Monitor } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { JobStatusBadge } from '@/components/jobs/job-status-badge';
import { useEmployerJob } from '@/lib/jobs-api';
import { formatSalary, timeAgo } from '@/lib/utils';
import { JOB_WORKPLACE_TYPES } from '@/lib/types';

export default function EmployerJobDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: job, isLoading } = useEmployerJob(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        <div className="h-64 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
      </div>
    );
  }
  if (!job) {
    return <p className="text-sm text-ink-muted">Job not found.</p>;
  }

  const workplaceLabel = JOB_WORKPLACE_TYPES.find((w) => w.value === job.workplaceType)?.label ?? job.workplaceType;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/employer/jobs" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to My Jobs
        </Link>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-navy">{job.title}</h1>
              <JobStatusBadge status={job.status} />
            </div>
            <p className="mt-1 text-sm text-ink-muted">Posted {timeAgo(job.createdAt)}</p>
          </div>
          <Link href={`/employer/jobs/${id}/edit`}>
            <Button size="sm" variant="secondary">
              <Pencil className="h-4 w-4" aria-hidden />
              Edit
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Job description</CardTitle></CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">{job.description}</p>
            </CardContent>
          </Card>
          {job.skills.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Required skills</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Badge key={skill} tone="neutral">{skill}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Job details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Detail icon={MapPin} label="Location" value={[job.area, job.city, job.state].filter(Boolean).join(', ')} />
              <Detail icon={Briefcase} label="Employment" value={job.employmentType} />
              <Detail icon={Monitor} label="Workplace" value={workplaceLabel} />
              {(job.salaryMin || job.salaryMax) && (
                <Detail icon={IndianRupee} label="Salary" value={formatSalary(job.salaryMin ?? 0, job.salaryMax ?? 0) + '/mo'} emerald />
              )}
              {job.experienceRequired !== null && (
                <Detail icon={Users} label="Experience" value={`${job.experienceRequired}+ years`} />
              )}
              <Detail icon={Users} label="Vacancies" value={String(job.vacancies)} />
              {job.education && <Detail icon={GraduationCap} label="Education" value={job.education} />}
              {job.deadline && (
                <Detail icon={Calendar} label="Deadline" value={new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, value, emerald }: { icon: React.ElementType; label: string; value: string; emerald?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
      <div>
        <p className="text-xs text-ink-muted">{label}</p>
        <p className={`font-medium ${emerald ? 'text-emerald-brand-dark' : 'text-navy'}`}>{value}</p>
      </div>
    </div>
  );
}
