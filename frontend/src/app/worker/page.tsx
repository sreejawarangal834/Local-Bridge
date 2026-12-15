'use client';

import Link from 'next/link';
import { UserRound, Sparkles, Briefcase, Image, Eye, PencilLine } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CompletionCard } from '@/components/worker/completion-card';
import { useSession, useWorkerProfile } from '@/lib/auth';

export default function WorkerOverviewPage() {
  const { data: session } = useSession();
  const { data: profileData, isLoading } = useWorkerProfile();
  const profile = profileData;

  const firstName = (session?.fullName ?? 'there').split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {profile?.headline ?? 'Your professional profile on Local Bridge.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/worker/edit">
            <Button variant="secondary" size="sm">
              <PencilLine className="h-4 w-4" aria-hidden />
              Edit Profile
            </Button>
          </Link>
          {profile && (
            <Link href={`/workers/${profile.id}`}>
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4" aria-hidden />
                Preview
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Completion + shortcuts grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <CompletionCard />

          {/* Profile visibility */}
          <Card>
            <CardContent className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-navy">Profile visibility</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {profile?.profileVisibility === 'public'
                    ? 'Your profile is visible to employers.'
                    : 'Your profile is hidden from employers.'}
                </p>
              </div>
              <Badge tone={profile?.profileVisibility === 'public' ? 'emerald' : 'neutral'}>
                {profile?.profileVisibility ?? 'public'}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Quick shortcuts */}
        <div className="space-y-3">
          {[
            { label: 'Add Skills', href: '/worker/skills', icon: Sparkles },
            { label: 'Add Experience', href: '/worker/experience', icon: Briefcase },
            { label: 'Add Portfolio', href: '/worker/portfolio', icon: Image },
            { label: 'View Profile', href: profile ? `/workers/${profile.id}` : '/worker/profile', icon: Eye },
          ].map(({ label, href, icon: Icon }) => (
            <Link key={label} href={href}>
              <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-medium text-navy transition-all hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card">
                <Icon className="h-4 w-4 text-emerald-brand-dark" aria-hidden />
                {label}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Skills" value={profile?.workerSkills?.length ?? 0} />
        <StatCard label="Experiences" value={profile?.workExperiences?.length ?? 0} />
        <StatCard label="Portfolio items" value={profile?.portfolioItems?.length ?? 0} />
        <StatCard label="Certifications" value={profile?.certifications?.length ?? 0} />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <p className="text-2xl font-semibold text-navy">{value}</p>
      <p className="mt-0.5 text-xs text-ink-muted">{label}</p>
    </div>
  );
}
