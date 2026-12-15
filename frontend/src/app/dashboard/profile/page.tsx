'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSession } from '@/lib/auth';

/**
 * This basic worker-profile stub is superseded by the full Module 2 worker
 * dashboard at /worker. We redirect users there for a better experience.
 */
export default function WorkerProfileRedirectPage() {
  const session = useSession();

  if (session.isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="container-page py-16">
          <div className="h-8 w-64 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-xl py-16">
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to dashboard
        </Link>
        <Card className="mt-4">
          <CardContent className="space-y-4">
            <h1 className="text-lg font-semibold text-navy">Worker profile</h1>
            <p className="text-sm text-ink-muted">
              Your full professional profile is now managed in the Worker Dashboard, where you can edit every section, manage skills, add experience and certifications, and build a shareable portfolio.
            </p>
            <Link href="/worker">
              <Button>
                Go to Worker Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
