'use client';

import Link from 'next/link';
import { PlusCircle, Briefcase, Eye, FileText, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from '@/lib/auth';
import { useEmployerJobStats, useEmployerJobs } from '@/lib/jobs-api';
import { useEmployerApplicationStats } from '@/lib/applications-api';
import { JobStatusBadge } from '@/components/jobs/job-status-badge';
import { timeAgo } from '@/lib/utils';

export default function EmployerOverviewPage() {
  const { data: session } = useSession();
  const { data: stats, isLoading: statsLoading } = useEmployerJobStats();
  const { data: jobs } = useEmployerJobs();
  const { data: appStats } = useEmployerApplicationStats();

  const firstName = (session?.fullName ?? 'there').split(' ')[0];
  const recentJobs = jobs?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy">Welcome back, {firstName}</h1>
          <p className="mt-1 text-sm text-ink-muted">Here is a snapshot of your job postings.</p>
        </div>
        <Link href="/employer/jobs/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden />
            Post a Job
          </Button>
        </Link>
      </div>

      {/* Application stats strip */}
      {appStats && appStats.total > 0 && (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-navy">Applications overview</p>
            <Link href="/employer/applications">
              <Button variant="ghost" size="sm">View all</Button>
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {[
              { label: 'Pending', value: appStats.pending },
              { label: 'Under Review', value: appStats.under_review },
              { label: 'Shortlisted', value: appStats.shortlisted },
              { label: 'Accepted', value: appStats.accepted },
              { label: 'Rejected', value: appStats.rejected },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-navy-faint p-3 text-center">
                <p className="text-xl font-semibold text-navy">{value}</p>
                <p className="text-xs text-ink-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          ))
        ) : (
          <>
            <StatCard label="Total postings" value={stats?.total ?? 0} tone="navy" />
            <StatCard label="Published" value={stats?.published ?? 0} tone="emerald" />
            <StatCard label="Drafts" value={stats?.draft ?? 0} tone="neutral" />
            <StatCard label="Closed" value={stats?.closed ?? 0} tone="neutral" />
          </>
        )}
      </div>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Post a new job', href: '/employer/jobs/new', icon: PlusCircle, desc: 'Create a draft and publish when ready' },
          { label: 'Manage jobs', href: '/employer/jobs', icon: Briefcase, desc: 'Edit, publish, or close existing postings' },
          { label: 'Business profile', href: '/employer/profile', icon: FileText, desc: 'Keep your business information current' },
        ].map(({ label, href, icon: Icon, desc }) => (
          <Link key={href} href={href}>
            <div className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-faint text-navy">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <p className="text-sm font-semibold text-navy">{label}</p>
              <p className="text-xs text-ink-muted">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent jobs */}
      {recentJobs.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent postings</CardTitle>
              <Link href="/employer/jobs">
                <Button variant="ghost" size="sm">View all</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-line p-0">
            {recentJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">{job.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{job.city} · {timeAgo(job.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <JobStatusBadge status={job.status} />
                  <Link href={`/employer/jobs/${job.id}/applicants`}>
                    <button className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy" aria-label="View applicants">
                      <Users className="h-4 w-4" />
                    </button>
                  </Link>
                  <Link href={`/employer/jobs/${job.id}`}>
                    <button className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy" aria-label="View job">
                      <Eye className="h-4 w-4" />
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {recentJobs.length === 0 && !statsLoading && (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No job postings yet</p>
          <p className="mt-1 text-sm text-ink-muted">Post your first job to start finding skilled workers.</p>
          <Link href="/employer/jobs/new" className="mt-4 inline-block">
            <Button size="sm">
              <PlusCircle className="h-4 w-4" aria-hidden />
              Post a Job
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  const bg = tone === 'emerald' ? 'bg-emerald-brand-faint' : tone === 'navy' ? 'bg-navy text-white' : 'bg-white';
  const text = tone === 'navy' ? 'text-white' : 'text-navy';
  const sub = tone === 'navy' ? 'text-white/70' : 'text-ink-muted';
  return (
    <div className={`rounded-2xl border border-line p-5 shadow-card ${bg}`}>
      <p className={`text-3xl font-semibold ${text}`}>{value}</p>
      <p className={`mt-0.5 text-xs ${sub}`}>{label}</p>
    </div>
  );
}
