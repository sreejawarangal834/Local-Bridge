'use client';

import { useState } from 'react';
import { Plus, Trash2, GraduationCap, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  useWorkerProfile,
  useAddEducation,
  useDeleteEducation,
  useAddCertification,
  useDeleteCertification,
  toErrorMessage,
} from '@/lib/auth';
import type { Education, Certification } from '@/lib/types';

export default function EducationPage() {
  const { data: profileData } = useWorkerProfile();
  const addEdu = useAddEducation();
  const deleteEdu = useDeleteEducation();
  const addCert = useAddCertification();
  const deleteCert = useDeleteCertification();

  const educations: Education[] = profileData?.educations ?? [];
  const certifications: Certification[] = profileData?.certifications ?? [];

  const [eduForm, setEduForm] = useState({ qualification: '', institutionName: '', completionYear: '' });
  const [certForm, setCertForm] = useState({ certificationName: '', issuingOrganization: '', issueDate: '', credentialUrl: '' });
  const [showEduForm, setShowEduForm] = useState(false);
  const [showCertForm, setShowCertForm] = useState(false);
  const [eduError, setEduError] = useState<string | null>(null);
  const [certError, setCertError] = useState<string | null>(null);

  const saveEdu = async () => {
    setEduError(null);
    if (!eduForm.qualification.trim()) { setEduError('Enter your qualification.'); return; }
    try {
      await addEdu.mutateAsync({
        qualification: eduForm.qualification.trim(),
        institutionName: eduForm.institutionName.trim() || undefined,
        completionYear: eduForm.completionYear ? parseInt(eduForm.completionYear, 10) : undefined,
      });
      setEduForm({ qualification: '', institutionName: '', completionYear: '' });
      setShowEduForm(false);
    } catch (error) {
      setEduError(toErrorMessage(error, 'Could not save education.'));
    }
  };

  const saveCert = async () => {
    setCertError(null);
    if (!certForm.certificationName.trim()) { setCertError('Enter the certification name.'); return; }
    try {
      await addCert.mutateAsync({
        certificationName: certForm.certificationName.trim(),
        issuingOrganization: certForm.issuingOrganization.trim() || undefined,
        issueDate: certForm.issueDate || undefined,
        credentialUrl: certForm.credentialUrl.trim() || undefined,
      });
      setCertForm({ certificationName: '', issuingOrganization: '', issueDate: '', credentialUrl: '' });
      setShowCertForm(false);
    } catch (error) {
      setCertError(toErrorMessage(error, 'Could not save certification.'));
    }
  };

  return (
    <div className="space-y-8">
      {/* Education */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-navy">Education</h1>
          <Button size="sm" onClick={() => setShowEduForm((p) => !p)}>
            <Plus className="h-4 w-4" aria-hidden />
            Add education
          </Button>
        </div>

        {showEduForm && (
          <Card>
            <CardHeader><CardTitle>Add education</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Qualification / Course" htmlFor="edu-qual" className="sm:col-span-2">
                <Input id="edu-qual" placeholder="e.g. ITI Electrician, 10th standard, B.Com" value={eduForm.qualification} onChange={(e) => setEduForm((f) => ({ ...f, qualification: e.target.value }))} />
              </Field>
              <Field label="Institution name" htmlFor="edu-inst" optional>
                <Input id="edu-inst" placeholder="e.g. Govt ITI Hyderabad" value={eduForm.institutionName} onChange={(e) => setEduForm((f) => ({ ...f, institutionName: e.target.value }))} />
              </Field>
              <Field label="Completion year" htmlFor="edu-year" optional>
                <Input id="edu-year" inputMode="numeric" placeholder="e.g. 2016" value={eduForm.completionYear} onChange={(e) => setEduForm((f) => ({ ...f, completionYear: e.target.value }))} />
              </Field>
              {eduError && <p className="sm:col-span-2 text-sm text-red-600" role="alert">{eduError}</p>}
              <div className="sm:col-span-2 flex gap-2">
                <Button onClick={() => void saveEdu()} loading={addEdu.isPending}>Save</Button>
                <Button variant="ghost" type="button" onClick={() => setShowEduForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {educations.length === 0 && !showEduForm ? (
          <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
            <GraduationCap className="mx-auto h-7 w-7 text-ink-muted/50" aria-hidden />
            <p className="mt-2 text-sm text-ink-muted">No education records. Education is not required for skilled workers.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {educations.map((edu) => (
              <Card key={edu.id}>
                <CardContent className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-navy">{edu.qualification}</p>
                    {edu.institutionName && <p className="text-sm text-ink-muted">{edu.institutionName}</p>}
                    {edu.completionYear && <p className="text-xs text-ink-muted">{edu.completionYear}</p>}
                  </div>
                  <button type="button" onClick={() => void deleteEdu.mutateAsync(edu.id)} className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Certifications */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-navy">Certifications</h2>
          <Button size="sm" variant="secondary" onClick={() => setShowCertForm((p) => !p)}>
            <Plus className="h-4 w-4" aria-hidden />
            Add certification
          </Button>
        </div>

        {showCertForm && (
          <Card>
            <CardHeader><CardTitle>Add certification</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Certification name" htmlFor="cert-name" className="sm:col-span-2">
                <Input id="cert-name" placeholder="e.g. Wireman License Class A" value={certForm.certificationName} onChange={(e) => setCertForm((f) => ({ ...f, certificationName: e.target.value }))} />
              </Field>
              <Field label="Issuing organisation" htmlFor="cert-org" optional>
                <Input id="cert-org" placeholder="e.g. TELCO" value={certForm.issuingOrganization} onChange={(e) => setCertForm((f) => ({ ...f, issuingOrganization: e.target.value }))} />
              </Field>
              <Field label="Issue date" htmlFor="cert-date" optional>
                <Input id="cert-date" type="date" value={certForm.issueDate} onChange={(e) => setCertForm((f) => ({ ...f, issueDate: e.target.value }))} />
              </Field>
              <Field label="Credential URL" htmlFor="cert-url" optional className="sm:col-span-2">
                <Input id="cert-url" placeholder="https://…" value={certForm.credentialUrl} onChange={(e) => setCertForm((f) => ({ ...f, credentialUrl: e.target.value }))} />
              </Field>
              {certError && <p className="sm:col-span-2 text-sm text-red-600" role="alert">{certError}</p>}
              <div className="sm:col-span-2 flex gap-2">
                <Button onClick={() => void saveCert()} loading={addCert.isPending}>Save</Button>
                <Button variant="ghost" type="button" onClick={() => setShowCertForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {certifications.length === 0 && !showCertForm ? (
          <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
            <Award className="mx-auto h-7 w-7 text-ink-muted/50" aria-hidden />
            <p className="mt-2 text-sm text-ink-muted">No certifications added yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {certifications.map((cert) => (
              <Card key={cert.id}>
                <CardContent className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-navy">{cert.certificationName}</p>
                    {cert.issuingOrganization && <p className="text-sm text-ink-muted">{cert.issuingOrganization}</p>}
                    {cert.issueDate && <p className="text-xs text-ink-muted">{new Date(cert.issueDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })}</p>}
                  </div>
                  <button type="button" onClick={() => void deleteCert.mutateAsync(cert.id)} className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
