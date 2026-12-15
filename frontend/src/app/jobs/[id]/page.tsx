'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MapPin, Briefcase, IndianRupee, Calendar, Users,
  GraduationCap, Monitor, Clock, ArrowLeft, Share2,
} from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ApplyModal } from '@/components/applications/apply-modal';
import { usePublicJob } from '@/lib/jobs-api';
import { formatSalary, timeAgo } from '@/lib/utils';
import { JOB_WORKPLACE_TYPES } from '@/lib/types';

function Detail({ icon: Icon, label, value, emerald }: {
  icon: React.ElementType; label: string; value: string; emerald?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
      <div>
        <p className="text-xs text-ink-muted">{label}</p>
        <p className={`text-sm font-medium ${emerald ? 'text-emerald-brand-dark' : 'text-navy'}`}>{value}</p>
      </div>
    </div>
  );
}

export default function JobDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: job, isLoading, isError } = usePublicJob(id);
  const [showApplyModal, setShowApplyModal] = useState(false);

  const copyUrl = () => navigator.clipboard.writeText(window.location.href);

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="container-page max-w-4xl py-10 space-y-4">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
          <div className="h-64 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
        </main>
      </>
    );
  }

  if (isError || !job) {
    return (
      <>
        <SiteHeader />
        <main className="container-page max-w-4xl py-16 text-center">
          <p className="text-lg font-semibold text-navy">Job not found</p>
          <p className="mt-2 text-sm text-ink-muted">This listing may have been closed or removed.</p>
          <Link href="/jobs" className="mt-4 inline-block">
            <Button variant="secondary">Browse all jobs</Button>
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const workplaceLabel = JOB_WORKPLACE_TYPES.find((w) => w.value === job.workplaceType)?.label ?? job.workplaceType;

  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-4xl py-10 sm:py-14">
        <Link href="/jobs" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to jobs
        </Link>

        <Card className="mt-5">
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-navy">{job.title}</h1>
                <p className="mt-1 text-base text-ink-muted">
                  {job.businessProfile.businessName ?? 'Local Employer'}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" aria-hidden />
                    {[job.area, job.city, job.state].filter(Boolean).join(', ')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" aria-hidden />
                    Posted {job.publishedAt ? timeAgo(job.publishedAt) : timeAgo(job.createdAt)}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                {(job.salaryMin || job.salaryMax) && (
                  <p className="text-xl font-semibold text-emerald-brand-dark">
                    {formatSalary(job.salaryMin ?? 0, job.salaryMax ?? 0)}
                    <span className="text-sm font-normal text-ink-muted">/mo</span>
                  </p>
                )}
                <div className="flex gap-2">
                  <Badge tone="neutral">{job.employmentType}</Badge>
                  <Badge tone="neutral">{workplaceLabel}</Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
              <Button size="lg" className="flex-1 sm:flex-none" onClick={() => setShowApplyModal(true)}>
                Apply Now
              </Button>
              <Button size="lg" variant="outline" onClick={copyUrl}>
                <Share2 className="h-4 w-4" aria-hidden />
                Share
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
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
          <div className="space-y-5">
            <Card>
              <CardHeader><CardTitle>Job details</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Detail icon={MapPin} label="Location" value={[job.area, job.city, job.state].filter(Boolean).join(', ')} />
                <Detail icon={Briefcase} label="Employment type" value={job.employmentType} />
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
                  <Detail icon={Calendar} label="Apply before"
                    value={new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>About the employer</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium text-navy">{job.businessProfile.businessName ?? 'Local Employer'}</p>
                {job.businessProfile.businessCategory && (
                  <p className="text-ink-muted">{job.businessProfile.businessCategory}</p>
                )}
                <p className="text-ink-muted">{[job.businessProfile.city, job.businessProfile.state].filter(Boolean).join(', ')}</p>
              </CardContent>
            </Card>
            {job.contactInfo && (
              <Card>
                <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm text-ink-muted">{job.contactInfo}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {showApplyModal && (
        <ApplyModal jobId={id} jobTitle={job.title} onClose={() => setShowApplyModal(false)} />
      )}

      <SiteFooter />
    </>
  );
}
