'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function EmployerProfilePage() {
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight text-navy">Business Profile</h1>
      <Card>
        <CardContent className="space-y-4">
          <p className="text-sm text-ink-muted">
            Your business profile is managed from the main dashboard. Keep it current so workers know who they are applying to.
          </p>
          <Link href="/dashboard/business">
            <Button>
              Manage Business Profile
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
