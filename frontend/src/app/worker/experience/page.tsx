'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Briefcase } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  useWorkerProfile,
  useAddExperience,
  useDeleteExperience,
  toErrorMessage,
} from '@/lib/auth';
import type { WorkExperience } from '@/lib/types';

const schema = z.object({
  jobTitle: z.string().min(2, 'Enter your job title'),
  companyName: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  startDate: z.string().min(1, 'Enter a start date'),
  endDate: z.string().optional().or(z.literal('')),
  currentlyWorking: z.boolean(),
  description: z.string().max(2000).optional().or(z.literal('')),
});

type FormValues = z.infer<typeof schema>;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' });
}

export default function ExperiencePage() {
  const { data: profileData } = useWorkerProfile();
  const addExp = useAddExperience();
  const deleteExp = useDeleteExperience();
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const experiences: WorkExperience[] = profileData?.workExperiences ?? [];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      jobTitle: '',
      companyName: '',
      location: '',
      startDate: '',
      endDate: '',
      currentlyWorking: false,
      description: '',
    },
  });

  const currentlyWorking = form.watch('currentlyWorking');

  const onSubmit = async (values: FormValues) => {
    setFormError(null);
    try {
      await addExp.mutateAsync({
        ...values,
        endDate: values.currentlyWorking ? undefined : (values.endDate || undefined),
      });
      form.reset();
      setShowForm(false);
    } catch (error) {
      setFormError(toErrorMessage(error, 'Could not save experience.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Work Experience</h1>
        <Button size="sm" onClick={() => setShowForm((prev) => !prev)}>
          <Plus className="h-4 w-4" aria-hidden />
          Add experience
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Add work experience</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
              <Field label="Job title" htmlFor="exp-title" className="sm:col-span-2" error={form.formState.errors.jobTitle?.message}>
                <Input id="exp-title" placeholder="e.g. Senior Electrician" {...form.register('jobTitle')} />
              </Field>
              <Field label="Company / Employer name" htmlFor="exp-company" optional error={form.formState.errors.companyName?.message}>
                <Input id="exp-company" placeholder="e.g. Sri Sai Electricals" {...form.register('companyName')} />
              </Field>
              <Field label="Location" htmlFor="exp-location" optional error={form.formState.errors.location?.message}>
                <Input id="exp-location" placeholder="e.g. Hyderabad" {...form.register('location')} />
              </Field>
              <Field label="Start date" htmlFor="exp-start" error={form.formState.errors.startDate?.message}>
                <Input id="exp-start" type="date" {...form.register('startDate')} />
              </Field>
              <Field label="End date" htmlFor="exp-end" optional>
                <Input id="exp-end" type="date" disabled={currentlyWorking} {...form.register('endDate')} />
              </Field>
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 text-sm font-medium text-navy">
                  <input type="checkbox" {...form.register('currentlyWorking')} className="rounded border-line" />
                  I currently work here
                </label>
              </div>
              <Field label="Responsibilities" htmlFor="exp-desc" optional className="sm:col-span-2">
                <textarea
                  id="exp-desc"
                  rows={3}
                  placeholder="Describe your key responsibilities and achievements…"
                  className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
                  {...form.register('description')}
                />
              </Field>
              {formError && <p className="sm:col-span-2 text-sm text-red-600" role="alert">{formError}</p>}
              <div className="sm:col-span-2 flex gap-2">
                <Button type="submit" loading={addExp.isPending}>Save experience</Button>
                <Button type="button" variant="ghost" onClick={() => { setShowForm(false); form.reset(); }}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {experiences.length === 0 && !showForm ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-medium text-navy">No experience added yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            Add your work history, or mark yourself as a fresher via Edit Profile.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <Card key={exp.id}>
              <CardContent className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-navy">{exp.jobTitle}</p>
                  {exp.companyName && <p className="mt-0.5 text-sm text-ink-muted">{exp.companyName}{exp.location ? ` · ${exp.location}` : ''}</p>}
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatDate(exp.startDate)} — {exp.currentlyWorking ? 'Present' : (exp.endDate ? formatDate(exp.endDate) : '—')}
                  </p>
                  {exp.currentlyWorking && <Badge tone="emerald" className="mt-1">Current</Badge>}
                  {exp.description && <p className="mt-2 text-sm text-ink-muted leading-relaxed">{exp.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => void deleteExp.mutateAsync(exp.id)}
                  className="shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete experience"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
