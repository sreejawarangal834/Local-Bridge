'use client';

import { notFound } from 'next/navigation';
import { MapPin, Clock, Briefcase, Share2, GraduationCap, Award } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePublicWorkerProfile } from '@/lib/auth';
import { PROFICIENCY_LEVELS } from '@/lib/types';
import { formatSalary } from '@/lib/utils';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

const LEVEL_TONE: Record<string, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  beginner: 'neutral', intermediate: 'amber', advanced: 'emerald', expert: 'navy',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' });
}

function AvailabilityLabel({ value }: { value: string | null }) {
  if (!value) return null;
  const map: Record<string, string> = {
    immediately: 'Available immediately',
    'from-date': 'Available from a date',
    'not-looking': 'Not actively looking',
  };
  return <span>{map[value] ?? value}</span>;
}

export default function PublicWorkerProfilePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: profile, isLoading, isError } = usePublicWorkerProfile(id);

  const copyUrl = () => navigator.clipboard.writeText(window.location.href);

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <div className="container-page max-w-3xl py-16 space-y-4">
          <div className="h-32 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          <div className="h-20 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
        </div>
      </>
    );
  }

  if (isError || !profile) {
    return (
      <>
        <SiteHeader />
        <main className="container-page max-w-3xl py-16 text-center">
          <p className="text-lg font-semibold text-navy">Profile not found</p>
          <p className="mt-2 text-sm text-ink-muted">This profile may be private or the link may be incorrect.</p>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-3xl py-10 sm:py-12 space-y-6">
        {/* Identity */}
        <Card>
          <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-navy-faint">
              {profile.profileImageUrl ? (
                <img src={`${API_BASE}${profile.profileImageUrl}`} alt={profile.fullName ?? 'Worker'} className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-3xl font-bold text-navy/40">
                  {profile.fullName?.[0] ?? '?'}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-navy">{profile.fullName ?? 'Worker'}</h1>
              {profile.headline && <p className="mt-1 text-base text-ink-muted">{profile.headline}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-ink-muted">
                {(profile.city || profile.area) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" aria-hidden />
                    {[profile.area, profile.city].filter(Boolean).join(', ')}
                  </span>
                )}
                {profile.availability && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" aria-hidden />
                    <AvailabilityLabel value={profile.availability} />
                  </span>
                )}
                {profile.profession && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4" aria-hidden />
                    {profile.profession}
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {profile.preferredEmploymentType && <Badge tone="navy">{profile.preferredEmploymentType}</Badge>}
                {profile.experienceYears != null && (
                  <Badge tone="neutral">{profile.experienceYears}+ yrs experience</Badge>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={copyUrl} className="shrink-0">
              <Share2 className="h-4 w-4" aria-hidden />
              Share profile
            </Button>
          </CardContent>
        </Card>

        {/* About */}
        {profile.professionalSummary && (
          <Card>
            <CardHeader><CardTitle>About</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-ink-muted">{profile.professionalSummary}</p>
            </CardContent>
          </Card>
        )}

        {/* Skills */}
        {profile.skills.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Skills</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span key={skill.name} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm">
                    <span className="font-medium text-navy">{skill.name}</span>
                    <Badge tone={LEVEL_TONE[skill.level] ?? 'neutral'} className="text-[10px]">{skill.level}</Badge>
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Experience */}
        {profile.workExperience.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Work experience</CardTitle></CardHeader>
            <CardContent className="divide-y divide-line p-0">
              {profile.workExperience.map((exp, index) => (
                <div key={index} className="flex gap-4 px-5 py-4">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy-faint text-navy">
                    <Briefcase className="h-4 w-4" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium text-navy">{exp.jobTitle}</p>
                    {exp.companyName && <p className="text-sm text-ink-muted">{exp.companyName}{exp.location ? ` · ${exp.location}` : ''}</p>}
                    <p className="mt-0.5 text-xs text-ink-muted">{formatDate(exp.startDate)} — {exp.currentlyWorking ? 'Present' : (exp.endDate ? formatDate(exp.endDate) : '—')}</p>
                    {exp.description && <p className="mt-2 text-sm leading-relaxed text-ink-muted">{exp.description}</p>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Education */}
        {profile.education.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Education</CardTitle></CardHeader>
            <CardContent className="divide-y divide-line p-0">
              {profile.education.map((edu, index) => (
                <div key={index} className="flex gap-4 px-5 py-4">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy-faint text-navy">
                    <GraduationCap className="h-4 w-4" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium text-navy">{edu.qualification}</p>
                    {edu.institutionName && <p className="text-sm text-ink-muted">{edu.institutionName}</p>}
                    {edu.completionYear && <p className="text-xs text-ink-muted">{edu.completionYear}</p>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Certifications */}
        {profile.certifications.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Certifications</CardTitle></CardHeader>
            <CardContent className="divide-y divide-line p-0">
              {profile.certifications.map((cert, index) => (
                <div key={index} className="flex gap-4 px-5 py-4">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy-faint text-navy">
                    <Award className="h-4 w-4" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium text-navy">{cert.certificationName}</p>
                    {cert.issuingOrganization && <p className="text-sm text-ink-muted">{cert.issuingOrganization}</p>}
                    {cert.issueDate && <p className="text-xs text-ink-muted">{formatDate(cert.issueDate)}</p>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Portfolio */}
        {profile.portfolio.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Portfolio</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {profile.portfolio.map((item, index) => (
                  <div key={index} className="rounded-2xl border border-line overflow-hidden">
                    {item.imageUrl && (
                      <div className="h-40 bg-navy-faint overflow-hidden">
                        <img src={`${API_BASE}${item.imageUrl}`} alt={item.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="p-4 space-y-1.5">
                      <p className="font-medium text-navy">{item.title}</p>
                      {item.category && <Badge tone="neutral">{item.category}</Badge>}
                      {item.description && <p className="text-xs text-ink-muted">{item.description}</p>}
                      {item.completedAt && <p className="text-xs text-ink-muted">{formatDate(item.completedAt)}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
