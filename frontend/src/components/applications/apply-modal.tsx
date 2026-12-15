'use client';

import { useState } from 'react';
import { X, FileText, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { useSession } from '@/lib/auth';
import { useSubmitApplication, useUploadResume } from '@/lib/applications-api';
import { ApiError } from '@/lib/api-client';
import Link from 'next/link';

interface ApplyModalProps {
  jobId: string;
  jobTitle: string;
  onClose: () => void;
}

export function ApplyModal({ jobId, jobTitle, onClose }: ApplyModalProps) {
  const { data: session } = useSession();
  const submitApplication = useSubmitApplication();
  const uploadResume = useUploadResume();

  const [coverLetter, setCoverLetter] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleResumeUpload = async (file: File) => {
    setError(null);
    try {
      const result = await uploadResume.mutateAsync(file);
      setResumeUrl(result.url);
      setResumeFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume upload failed.');
    }
  };

  const handleSubmit = async () => {
    setError(null);
    try {
      await submitApplication.mutateAsync({
        jobId,
        coverLetter: coverLetter.trim() || undefined,
        additionalInfo: additionalInfo.trim() || undefined,
        resumeUrl: resumeUrl ?? undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not submit your application. Please try again.',
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Apply for ${jobTitle}`}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-base font-semibold text-navy">
            {submitted ? 'Application submitted' : `Apply for ${jobTitle}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!session ? (
            <div className="space-y-3 text-center">
              <p className="text-sm text-ink-muted">You need to log in to apply for jobs.</p>
              <Link href="/login">
                <Button className="w-full">Log in to apply</Button>
              </Link>
            </div>
          ) : !session.hasWorkerProfile ? (
            <div className="space-y-3 text-center">
              <p className="text-sm text-ink-muted">
                You need a worker profile to apply. Create one first, then come back to apply.
              </p>
              <Link href="/worker/edit">
                <Button className="w-full">Create worker profile</Button>
              </Link>
            </div>
          ) : submitted ? (
            <div className="space-y-4 text-center py-4">
              <CheckCircle className="mx-auto h-12 w-12 text-emerald-brand" aria-hidden />
              <div>
                <p className="text-base font-semibold text-navy">Application submitted!</p>
                <p className="mt-1 text-sm text-ink-muted">
                  You will be notified when the employer reviews your application.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link href="/worker/applications">
                  <Button variant="secondary" size="sm">View my applications</Button>
                </Link>
                <Button size="sm" onClick={onClose}>Close</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Pre-filled info */}
              <div className="rounded-xl bg-navy-faint px-4 py-3">
                <p className="text-xs font-medium text-ink-muted">Applying as</p>
                <p className="mt-0.5 text-sm font-semibold text-navy">{session.fullName ?? 'You'}</p>
                <p className="text-xs text-ink-muted">{session.phoneNumber}</p>
              </div>

              {/* Resume upload */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-navy">
                  Resume <span className="text-xs font-normal text-ink-muted">(optional — PDF or Word, max 5 MB)</span>
                </label>
                <label
                  htmlFor="resume-upload"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-navy-faint"
                >
                  <FileText className="h-4 w-4" aria-hidden />
                  {uploadResume.isPending ? 'Uploading…' : resumeFileName ? resumeFileName : 'Upload resume'}
                </label>
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleResumeUpload(file);
                  }}
                />
                {resumeFileName && (
                  <p className="text-xs text-emerald-brand-dark">✓ {resumeFileName} ready</p>
                )}
              </div>

              {/* Cover letter */}
              <Field label="Cover letter" htmlFor="cover-letter" optional hint="Why are you a good fit?">
                <textarea
                  id="cover-letter"
                  rows={4}
                  className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
                  placeholder="Briefly describe your experience and why you are interested in this role…"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  maxLength={3000}
                />
              </Field>

              {/* Additional info */}
              <Field label="Additional information" htmlFor="additional-info" optional>
                <textarea
                  id="additional-info"
                  rows={2}
                  className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
                  placeholder="Availability, expected salary, or anything else the employer should know…"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  maxLength={1000}
                />
              </Field>

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={onClose}>Cancel</Button>
                <Button onClick={() => void handleSubmit()} loading={submitApplication.isPending}>
                  Submit application
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
