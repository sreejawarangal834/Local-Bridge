'use client';

import Link from 'next/link';
import { MapPin, Clock, Briefcase, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SAMPLE_JOBS } from '@/lib/jobs';
import { formatSalary, timeAgo } from '@/lib/utils';

export function FeaturedJobs() {
  const jobs = SAMPLE_JOBS.slice(0, 3);
  return (
    <section className="border-y border-line bg-white">
      <div className="container-page py-16 sm:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand-dark">Fresh openings</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">Featured Jobs</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
              These are sample listings shown for demonstration until employers publish real openings on Local Bridge.
            </p>
          </div>
          <Link href="/jobs" className="shrink-0">
            <Button variant="secondary">
              View all jobs
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {jobs.map((job) => (
            <article key={job.id} className="rounded-2xl border border-line bg-cream p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-navy">{job.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-muted">{job.company}</p>
                </div>
                <Badge tone="amber">Sample</Badge>
              </div>
              <dl className="mt-4 space-y-2 text-sm text-ink-muted">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                  <dd>{job.location}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <IndianRupeePlaceholder />
                  <dd className="font-medium text-emerald-brand-dark">{formatSalary(job.salaryMin, job.salaryMax)}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 shrink-0" aria-hidden />
                  <dd>
                    {job.employmentType} · {job.experienceYears}+ yrs experience
                  </dd>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden />
                  <dd>Posted {timeAgo(job.postedAt)}</dd>
                </div>
              </dl>
              <Link
                href={`/jobs?category=${job.category}`}
                className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-emerald-brand-dark hover:underline"
              >
                View similar openings
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function IndianRupeePlaceholder() {
  return <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-xs font-bold text-emerald-brand-dark">₹</span>;
}
