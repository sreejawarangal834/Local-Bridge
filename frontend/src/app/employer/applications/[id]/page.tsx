'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, GraduationCap, Briefcase, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ApplicationStatusBadge } from '@/components/applications/application-status-badge';
import { useEmployerApplication, useUpdateApplicationStatus } from '@/lib/applications-api';
import { APPLICATION_STATUS_LABELS } from '@/lib/types';
import type { ApplicationStatus } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api-client';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

const EMPLOYER_ACTIONS: { status: ApplicationStatus; label: string }[] = [
  { status: 'under_review', label: 'Move to Review' },
  { status: 'shortlisted', label: 'Shortlist' },
  { status: 'accepted', label: 'Accept' },
  { status: 'rejected', label: 'Reject' },
];

function ConfirmDialog({ applicantName, newStatus, onConfirm, onCancel, loading }: {
  applicantName: string; newStatus: ApplicationStatus;
  onConfirm: (note: string) => void; onCancel: () => void; loading: boolean;
}) {
  const [note, setNote] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-sm font-semibold text-navy">{APPLICATION_STATUS_LABELS[newStatus]} — {applicantName}</p>
        <textarea className="mt-3 block w-full rounded-xl border border-line px-3 py-2 text-sm focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
          placeholder="Optional note..." rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button size="sm" variant={newStatus === 'rejected' ? 'danger' : 'primary'} onClick={() => onConfirm(note)} loading={loading}>Confirm</Button>
        </div>
      </div>
    </div>
  );
}

export default function EmployerApplicationDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: application, isLoading, refetch } = useEmployerApplication(id);
  const updateStatus = useUpdateApplicationStatus();
  const [confirm, setConfirm] = useState<{ newStatus: ApplicationStatus } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStatusUpdate = async (note: string) => {
    if (!confirm || !application) return;
    setError(null);
    try {
      await updateStatus.mutateAsync({ id, status: confirm.newStatus, note: note || undefined });
      setConfirm(null);
      void refetch();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update status.');
      setConfirm(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        <div className="h-64 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="rounded-2xl border border-line bg-white p-10 text-center">
        <p className="text-sm text-ink-muted">Application not found.</p>
        <Link href="/employer/applications"><Button variant="secondary" size="sm" className="mt-4">Back</Button></Link>
      </div>
    );
  }

  const worker = application.workerProfile;
  const user = worker.user;
  const applicantName = user.fullName ?? 'Applicant';

  return (
    <div className="space-y-5">
      <div>
        <Link href="/employer/applications" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to All Applications
        </Link>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-navy">{applicantName}</h1>
            <p className="mt-1 text-sm text-ink-muted">Applied for {application.job.title} · {timeAgo(application.appliedAt)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ApplicationStatusBadge status={application.status} />
            {application.status !== 'withdrawn' && EMPLOYER_ACTIONS.filter((a) => a.status !== application.status).map((action) => (
              <Button key={action.status} size="sm" variant={action.status === 'rejected' ? 'danger' : action.status === 'accepted' ? 'primary' : 'secondary'}
                onClick={() => setConfirm({ newStatus: action.status })}>
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Worker profile summary */}
          <Card>
            <CardHeader><CardTitle>Worker profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-faint text-xl font-bold text-navy/40">
                  {applicantName[0]}
                </div>
                <div>
                  <p className="font-semibold text-navy">{applicantName}</p>
                  <p className="text-sm text-ink-muted">{worker.profession ?? 'Professional'}{worker.experienceYears != null ? ` · ${worker.experienceYears}+ yrs` : ''}</p>
                  <p className="text-xs text-ink-muted">{[user.city].filter(Boolean).join(', ')}</p>
                </div>
              </div>
              {worker.workerSkills.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-ink-muted mb-1.5">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {worker.workerSkills.map((s) => <Badge key={s.skillName} tone="neutral">{s.skillName}</Badge>)}
                  </div>
                </div>
              )}
              {worker.workExperiences.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-ink-muted mb-2">Recent experience</p>
                  <div className="space-y-2">
                    {worker.workExperiences.map((exp, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
                        <div>
                          <p className="text-sm font-medium text-navy">{exp.jobTitle}</p>
                          {exp.companyName && <p className="text-xs text-ink-muted">{exp.companyName}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {worker.educations.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-ink-muted mb-2">Education</p>
                  {worker.educations.map((edu, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
                      <p className="text-sm text-navy">{edu.qualification}{edu.institutionName ? ` — ${edu.institutionName}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
              <Link href={`/workers/${worker.id}`} target="_blank">
                <Button variant="ghost" size="sm">View full profile</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Cover letter */}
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
                  {application.statusHistory.map((entry) => (
                    <li key={entry.id} className="relative">
                      <span className="absolute -left-[21px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-navy" aria-hidden />
                      <div>
                        <ApplicationStatusBadge status={entry.newStatus} />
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

        {/* Right sidebar */}
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Application details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Applied</p>
                <p className="font-medium text-navy">{new Date(application.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Status</p>
                <ApplicationStatusBadge status={application.status} />
              </div>
              {application.resumeUrl && (
                <div>
                  <p className="text-xs text-ink-muted">Resume</p>
                  <a href={`${API_BASE}${application.resumeUrl}`} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-brand-dark hover:underline">
                    <FileText className="h-4 w-4" aria-hidden />Download resume
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {confirm && (
        <ConfirmDialog applicantName={applicantName} newStatus={confirm.newStatus}
          onConfirm={(note) => void handleStatusUpdate(note)} onCancel={() => setConfirm(null)} loading={updateStatus.isPending} />
      )}
    </div>
  );
}
