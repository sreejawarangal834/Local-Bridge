'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  Bell,
  UserRound,
  Building2,
  ClipboardList,
  Search,
  Plus,
} from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSession } from '@/lib/auth';
import { SAMPLE_JOBS } from '@/lib/jobs';
import { formatSalary } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isLoading } = useSession();

  useEffect(() => {
    if (!isLoading && !session) {
      router.replace('/login');
    }
  }, [isLoading, session, router]);

  if (isLoading || !session) {
    return (
      <>
        <SiteHeader />
        <main className="container-page py-16">
          <div className="h-8 w-64 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="h-28 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
            <div className="h-28 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
            <div className="h-28 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          </div>
        </main>
      </>
    );
  }

  const firstName = (session.fullName ?? 'there').split(' ')[0];
  const recommendedJobs = SAMPLE_JOBS.slice(0, 3);
  const profilePercent = session.profileComplete ? 100 : 60;

  return (
    <>
      <SiteHeader />
      <main className="container-page py-10 sm:py-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-navy">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Here is what is happening with your Local Bridge account.
            </p>
          </div>
          {!session.profileComplete ? (
            <Link href="/register" className="shrink-0">
              <Button variant="secondary" size="sm">
                Complete your profile
              </Button>
            </Link>
          ) : null}
        </div>

        {!session.hasWorkerProfile && !session.hasBusinessProfile ? (
          <p className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink-muted">
            You have not set up a worker or business profile yet. Finish onboarding to unlock your dashboard capabilities.
          </p>
        ) : null}

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <StatTile label="Profile completion" value={`${profilePercent}%`} icon={<UserRound className="h-4 w-4" aria-hidden />} />
          <StatTile label="Applications" value="0" icon={<ClipboardList className="h-4 w-4" aria-hidden />} />
          <StatTile label="Notifications" value="0" icon={<Bell className="h-4 w-4" aria-hidden />} />
        </div>

        {session.hasWorkerProfile ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-navy">Worker tools</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Find your next job</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Search openings by profession and location across Telangana.
                  </p>
                  <Link href="/jobs">
                    <Button className="w-full">
                      <Search className="h-4 w-4" aria-hidden />
                      Search jobs
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>My worker profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Keep your skills and experience current so employers find you.
                  </p>
                  <Link href="/dashboard/profile">
                    <Button variant="secondary" className="w-full">
                      <UserRound className="h-4 w-4" aria-hidden />
                      Open my profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Application updates and employer messages will appear here.
                  </p>
                  <Badge tone="neutral">Coming in a future module</Badge>
                </CardContent>
              </Card>
            </div>
            <div className="mt-6">
              <h3 className="text-base font-semibold text-navy">Recommended local jobs</h3>
              <p className="mt-1 text-xs text-ink-muted">
                Sample listings shown until employers publish real openings.
              </p>
              <ul className="mt-4 grid gap-4 md:grid-cols-3">
                {recommendedJobs.map((job) => (
                  <li key={job.id}>
                    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-base font-semibold text-navy">{job.title}</p>
                          <p className="mt-0.5 text-sm text-ink-muted">{job.company}</p>
                        </div>
                        <Badge tone="amber">Sample</Badge>
                      </div>
                      <dl className="mt-4 flex-1 space-y-2 text-sm text-ink-muted">
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 shrink-0" aria-hidden />
                          <dd>{job.location}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-xs font-bold text-emerald-brand-dark">₹</span>
                          <dd className="font-medium text-emerald-brand-dark">{formatSalary(job.salaryMin, job.salaryMax)}</dd>
                        </div>
                      </dl>
                    </article>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {session.hasBusinessProfile ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-navy">Employer tools</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Post a job</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Publish an opening and reach skilled professionals in your area.
                  </p>
                  <Button className="w-full" disabled title="Job posting arrives in the next module">
                    <Plus className="h-4 w-4" aria-hidden />
                    Post a Job
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Active jobs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-4xl font-semibold text-navy">0</p>
                  <p className="text-sm text-ink-muted">You have no active job postings yet.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Applications received</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-semibold text-navy">0</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Business profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Keep your business details current for job seekers.
                  </p>
                  <Link href="/dashboard/business">
                    <Button variant="secondary" className="w-full">
                      <Building2 className="h-4 w-4" aria-hidden />
                      Manage business profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Manage jobs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ink-muted">
                    Manage your postings and shortlist candidates once job posting ships.
                  </p>
                  <Badge tone="neutral">Coming in a future module</Badge>
                </CardContent>
              </Card>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}

function StatTile({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-faint text-navy">{icon}</span>
      <div>
        <p className="text-2xl font-semibold text-navy">{value}</p>
        <p className="text-xs text-ink-muted">{label}</p>
      </div>
    </div>
  );
}
