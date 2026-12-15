'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useWorkerCompletion } from '@/lib/auth';

const SECTION_ROUTES: Record<string, string> = {
  profilePhotograph: '/worker/edit',
  personalInformation: '/worker/edit',
  headline: '/worker/edit',
  aboutSection: '/worker/edit',
  profession: '/worker/edit',
  skills: '/worker/skills',
  experience: '/worker/experience',
  location: '/worker/preferences',
  jobPreferences: '/worker/preferences',
  portfolio: '/worker/portfolio',
};

export function CompletionCard() {
  const { data: completion, isLoading } = useWorkerCompletion();

  if (isLoading) {
    return <div className="h-24 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />;
  }
  if (!completion) return null;

  const pct = completion.percentage;
  const color = pct >= 80 ? 'bg-emerald-brand' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400';

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-navy">Profile completion</p>
          <span className="text-lg font-semibold text-navy">{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div
            className={`h-full rounded-full transition-all ${color}`}
            style={{ width: `${pct}%` }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        {completion.suggestions.length > 0 ? (
          <ul className="space-y-1.5">
            {completion.suggestions.slice(0, 3).map((suggestion, index) => {
              const section = completion.missing[index];
              const route = SECTION_ROUTES[section] ?? '/worker/edit';
              return (
                <li key={suggestion}>
                  <Link
                    href={route}
                    className="flex items-center gap-2 text-sm text-ink-muted hover:text-navy"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
                    {suggestion}
                    <ArrowRight className="ml-auto h-3.5 w-3.5" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-emerald-brand-dark">Your profile is complete.</p>
        )}
      </CardContent>
    </Card>
  );
}
