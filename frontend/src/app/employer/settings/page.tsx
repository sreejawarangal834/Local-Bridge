'use client';

import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSession, useLogout } from '@/lib/auth';

export default function EmployerSettingsPage() {
  const { data: session } = useSession();
  const logout = useLogout();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight text-navy">Settings</h1>
      <Card>
        <CardHeader><CardTitle>Account</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-navy">Mobile number</p>
              <p className="mt-0.5 text-sm text-ink-muted">{session?.phoneNumber}</p>
            </div>
            <Badge tone={session?.phoneVerified ? 'emerald' : 'neutral'}>
              {session?.phoneVerified ? 'Verified' : 'Unverified'}
            </Badge>
          </div>
          <div className="pt-2 border-t border-line">
            <Button
              variant="danger"
              size="sm"
              onClick={() => logout.mutate()}
              loading={logout.isPending}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Log out
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Capabilities</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-navy">Employer profile</p>
            <Badge tone={session?.hasBusinessProfile ? 'emerald' : 'neutral'}>
              {session?.hasBusinessProfile ? 'Active' : 'Not set up'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-navy">Worker profile</p>
            {session?.hasWorkerProfile ? (
              <Badge tone="emerald">Active</Badge>
            ) : (
              <Link href="/register?type=worker">
                <Button variant="secondary" size="sm">Add worker capability</Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
