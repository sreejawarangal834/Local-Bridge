'use client';

import Link from 'next/link';
import { MapPin, Clock, Briefcase, ExternalLink, PencilLine, Share2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession, useWorkerProfile } from '@/lib/auth';
import { PROFICIENCY_LEVELS } from '@/lib/types';
import { formatSalary } from '@/lib/utils';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

const LEVEL_TONE: Record<string, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  beginner: 'neutral', intermediate: 'amber', advanced: 'emerald', expert: 'navy',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' });
}

export default function MyProfilePage() {
  const { data: session } = useSession();
  const { data: profile, isLoading } = useWorkerProfile();

  if (isLoading) return <div className="h-64 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />;

  const profileUrl = profile ? `${typeof window !== 'undefined' ? window.location.origin : ''}/workers/${profile.id}` : '';

  const copyUrl = () => {
    if (profileUrl) navigator.clipboard.writeText(profileUrl);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">My Profile</h1>
        <div className="flex gap-2">
          <Link href="/worker/edit">
            <Button variant="secondary" size="sm">
              <PencilLine className="h-4 w-4" aria-hidden />
              Edit
            </Button>
          </Link>
          {profile && (
            <>
              <Button variant="outline" size="sm" onClick={copyUrl}>
                <Share2 className="h-4 w-4" aria-hidden />
                Copy profile URL
              </Button>
              <Link href={`/workers/${profile.id}`} target="_blank">
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  Public view
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Identity card */}
      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-navy-faint">
            {profile?.profileImageUrl ? (
              <img src={`${API_BASE}${profile.profileImageUrl}`} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-2xl font-bold text-navy/40">
                {session?.fullName?.[0] ?? '?'}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-navy">{session?.fullName ?? 'Your name'}</h2>
            {profile?.headline && <p className="mt-0.5 text-sm text-ink-muted">{profile.headline}</p>}
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-ink-muted">
              {session?.city && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{session.city}</span>}
              {profile?.availability && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{profile.availability.replace('-', ' ')}</span>}
              {profile?.profession && <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" aria-hidden />{profile.profession}</span>}
            </div>
            <div className="mt-2 flex gap-2">
              <Badge tone={profile?.profileVisibility === 'public' ? 'emerald' : 'neutral'}>
                {profile?.profileVisibility ?? 'public'}
              </Badge>
              {profile?.preferredEmploymentType && (
                <Badge tone="navy">{profile.preferredEmploymentType}</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {profile?.professionalSummary && (
        <Card>
          <CardHeader><CardTitle>About me</CardTitle></CardHeader>
          <CardContent><p className="text-sm leading-relaxed text-ink-muted">{profile.professionalSummary}</p></CardContent>
        </Card>
      )}

      {/* Skills */}
      {(profile?.workerSkills?.length ?? 0) > 0 && (
        <Card>
          <CardHeader><CardTitle>Skills</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile!.workerSkills.map((skill) => (
                <span key={skill.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm">
                  <span className="font-medium text-navy">{skill.skillName}</span>
                  <Badge tone={LEVEL_TONE[skill.proficiencyLevel] ?? 'neutral'} className="text-[10px]">{skill.proficiencyLevel}</Badge>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Experience */}
      {(profile?.workExperiences?.length ?? 0) > 0 && (
        <Card>
          <CardHeader><CardTitle>Work experience</CardTitle></CardHeader>
          <CardContent className="divide-y divide-line p-0">
            {profile!.workExperiences.map((exp) => (
              <div key={exp.id} className="px-5 py-4">
                <p className="font-medium text-navy">{exp.jobTitle}</p>
                {exp.companyName && <p className="text-sm text-ink-muted">{exp.companyName}{exp.location ? ` · ${exp.location}` : ''}</p>}
                <p className="mt-0.5 text-xs text-ink-muted">{formatDate(exp.startDate)} — {exp.currentlyWorking ? 'Present' : (exp.endDate ? formatDate(exp.endDate) : '—')}</p>
                {exp.description && <p className="mt-2 text-sm leading-relaxed text-ink-muted">{exp.description}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Education */}
      {(profile?.educations?.length ?? 0) > 0 && (
        <Card>
          <CardHeader><CardTitle>Education</CardTitle></CardHeader>
          <CardContent className="divide-y divide-line p-0">
            {profile!.educations.map((edu) => (
              <div key={edu.id} className="px-5 py-4">
                <p className="font-medium text-navy">{edu.qualification}</p>
                {edu.institutionName && <p className="text-sm text-ink-muted">{edu.institutionName}</p>}
                {edu.completionYear && <p className="text-xs text-ink-muted">{edu.completionYear}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Salary preferences */}
      {(profile?.expectedSalaryMin || profile?.expectedSalaryMax) ? (
        <Card>
          <CardHeader><CardTitle>Salary expectations</CardTitle></CardHeader>
          <CardContent>
            <p className="text-lg font-semibold text-emerald-brand-dark">
              {formatSalary(profile!.expectedSalaryMin ?? 0, profile!.expectedSalaryMax ?? 0)}
              <span className="ml-1 text-sm font-normal text-ink-muted">/ {profile!.salaryPeriod ?? 'month'}</span>
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
