'use client';

import Link from 'next/link';
import { ArrowLeft, FileText, XCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ApplicationStatusBadge } from '@/components/applications/application-status-badge';
import { useMyApplication, useWithdrawApplication } from '@/lib/applications-api';
import { APPLICATION_STATUS_LABELS } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { useState } from 'react';
import { ApiError } from '@/lib/api-client';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export default function ApplicationDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: application, isLoading } = useMyApplication(id);
  const withdraw = useWithdrawApplication();
  const [error, setError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleWithdraw = async () => {
    setError(null);
    try {
      await withdraw.mutateAsync(id);
      setShowConfirm(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not withdraw application.');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        <div className="h-48 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="rounded-2xl border border-line bg-white p-10 text-center">
        <p className="text-sm text-ink-muted">Application not found.</p>
        <Link href="/worker/applications" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">Back to applications</Button>
        </Link>
      </div>
    );
  }

  const canWithdraw = ['pending', 'under_review'].includes(application.status);

  return (
    <div className="space-y-5">
      <div>
        <Link href="/worker/applications" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to My Applications
        </Link>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-navy">{application.job.title}</h1>
            <p className="mt-1 text-sm text-ink-muted">
              {application.job.businessProfile.businessName ?? 'Employer'} · {application.job.city}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ApplicationStatusBadge status={application.status} />
            {canWithdraw && (
              <Button size="sm" variant="secondary" onClick={() => setShowConfirm(true)}>
                <XCircle className="h-4 w-4" aria-hidden />
                Withdraw
              </Button>
            )}
            <Link href={`/jobs/${application.jobId}`}>
              <Button size="sm" variant="ghost">View job</Button>
            </Link>
          </div>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {application.coverLetter && (
            <Card>
              <CardHeader><CardTitle>Cover letter</CardTitle></CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">{application.coverLetter}</p>
              </CardContent>
            </Card>
          )}

          {application.additionalInfo && (
            <Card>
              <CardHeader><CardTitle>Additional information</CardTitle></CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">{application.additionalInfo}</p>
              </CardContent>
            </Card>
          )}

          {/* Status history */}
          {application.statusHistory.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Status history</CardTitle></CardHeader>
              <CardContent>
                <ol className="relative border-l border-line pl-5 space-y-4">
                  {application.statusHistory.map((entry, index) => (
                    <li key={entry.id} className="relative">
                      <span className="absolute -left-[21px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-navy" aria-hidden />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <ApplicationStatusBadge status={entry.newStatus} />
                          {index === 0 && <span className="text-xs text-ink-muted">(initial)</span>}
                        </div>
                        {entry.note && <p className="mt-1 text-xs text-ink-muted">{entry.note}</p>}
                        <p className="mt-0.5 text-xs text-ink-muted">{timeAgo(entry.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Application details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Applied</p>
                <p className="font-medium text-navy">{new Date(application.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Last updated</p>
                <p className="font-medium text-navy">{timeAgo(application.updatedAt)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Status</p>
                <ApplicationStatusBadge status={application.status} />
              </div>
              {application.resumeUrl && (
                <div>
                  <p className="text-xs text-ink-muted">Resume</p>
                  <a
                    href={`${API_BASE}${application.resumeUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-brand-dark hover:underline"
                  >
                    <FileText className="h-4 w-4" aria-hidden />
                    Download resume
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <p className="text-sm text-navy">Withdraw this application? You can reapply later if the job is still open.</p>
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="ghost" size="sm" onClick={() => setShowConfirm(false)} disabled={withdraw.isPending}>Cancel</Button>
              <Button variant="danger" size="sm" onClick={() => void handleWithdraw()} loading={withdraw.isPending}>Withdraw</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
