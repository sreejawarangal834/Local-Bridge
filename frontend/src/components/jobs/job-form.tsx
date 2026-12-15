'use client';

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  PROFESSION_CATEGORIES,
  JOB_EMPLOYMENT_TYPES,
  JOB_WORKPLACE_TYPES,
  EDUCATION_LEVELS,
  STATES,
} from '@/lib/types';
import type { Job, CreateJobInput } from '@/lib/types';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().min(20, 'Description must be at least 20 characters').max(5000),
  category: z.string().min(1, 'Select a job category'),
  vacancies: z.coerce.number().int().min(1).max(999).default(1),
  employmentType: z.string().min(1, 'Select employment type'),
  workplaceType: z.string().default('on_site'),
  experienceRequired: z.coerce.number().int().min(0).max(40).optional().or(z.literal('')),
  salaryMin: z.coerce.number().int().min(0).optional().or(z.literal('')),
  salaryMax: z.coerce.number().int().min(0).optional().or(z.literal('')),
  city: z.string().min(2, 'Enter a city'),
  state: z.string().default('Telangana'),
  area: z.string().max(80).optional().or(z.literal('')),
  education: z.string().max(200).optional().or(z.literal('')),
  deadline: z.string().optional().or(z.literal('')),
  contactInfo: z.string().max(200).optional().or(z.literal('')),
});

type FormValues = z.infer<typeof schema>;

interface JobFormProps {
  existingJob?: Job;
  onSubmit: (data: CreateJobInput & { skills: string[] }) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
  error?: string | null;
}

export function JobForm({ existingJob, onSubmit, submitLabel, isSubmitting, error }: JobFormProps) {
  const [skills, setSkills] = useState<string[]>(existingJob?.skills ?? []);
  const [skillDraft, setSkillDraft] = useState('');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      vacancies: 1,
      employmentType: '',
      workplaceType: 'on_site',
      experienceRequired: '',
      salaryMin: '',
      salaryMax: '',
      city: '',
      state: 'Telangana',
      area: '',
      education: '',
      deadline: '',
      contactInfo: '',
    },
  });

  useEffect(() => {
    if (existingJob) {
      form.reset({
        title: existingJob.title,
        description: existingJob.description,
        category: existingJob.category,
        vacancies: existingJob.vacancies,
        employmentType: existingJob.employmentType,
        workplaceType: existingJob.workplaceType,
        experienceRequired: existingJob.experienceRequired ?? '',
        salaryMin: existingJob.salaryMin ?? '',
        salaryMax: existingJob.salaryMax ?? '',
        city: existingJob.city,
        state: existingJob.state,
        area: existingJob.area ?? '',
        education: existingJob.education ?? '',
        deadline: existingJob.deadline ? existingJob.deadline.slice(0, 10) : '',
        contactInfo: existingJob.contactInfo ?? '',
      });
      setSkills(existingJob.skills);
    }
  }, [existingJob, form]);

  const addSkill = () => {
    const name = skillDraft.trim().slice(0, 60);
    if (!name || skills.includes(name) || skills.length >= 15) return;
    setSkills((prev) => [...prev, name]);
    setSkillDraft('');
  };

  const handleSubmit = async (values: FormValues) => {
    const payload: CreateJobInput & { skills: string[] } = {
      title: values.title,
      description: values.description,
      category: values.category,
      skills,
      vacancies: values.vacancies,
      employmentType: values.employmentType,
      workplaceType: values.workplaceType,
      experienceRequired: values.experienceRequired !== '' ? Number(values.experienceRequired) : undefined,
      salaryMin: values.salaryMin !== '' ? Number(values.salaryMin) : undefined,
      salaryMax: values.salaryMax !== '' ? Number(values.salaryMax) : undefined,
      city: values.city,
      state: values.state,
      area: values.area || undefined,
      education: values.education || undefined,
      deadline: values.deadline || undefined,
      contactInfo: values.contactInfo || undefined,
    };
    await onSubmit(payload);
  };

  const { formState: { errors } } = form;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {/* Basic info */}
      <Card>
        <CardHeader><CardTitle>Job details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Job title" htmlFor="job-title" className="sm:col-span-2" error={errors.title?.message}>
            <Input id="job-title" placeholder="e.g. Senior Electrician" {...form.register('title')} />
          </Field>
          <Field label="Job description" htmlFor="job-desc" className="sm:col-span-2" error={errors.description?.message}>
            <textarea
              id="job-desc"
              rows={5}
              placeholder="Describe the role, responsibilities, and what you are looking for..."
              className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
              {...form.register('description')}
            />
          </Field>
          <Field label="Job category / profession" htmlFor="job-category" error={errors.category?.message}>
            <Select id="job-category" {...form.register('category')}>
              <option value="">Choose a category</option>
              {PROFESSION_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>{cat.label}</option>
              ))}
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="Number of vacancies" htmlFor="job-vacancies" error={errors.vacancies?.message}>
            <Input id="job-vacancies" type="number" min={1} max={999} {...form.register('vacancies')} />
          </Field>
        </CardContent>
      </Card>

      {/* Employment terms */}
      <Card>
        <CardHeader><CardTitle>Employment terms</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Employment type" htmlFor="job-emp-type" error={errors.employmentType?.message}>
            <Select id="job-emp-type" {...form.register('employmentType')}>
              <option value="">Choose type</option>
              {JOB_EMPLOYMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Workplace type" htmlFor="job-workplace">
            <Select id="job-workplace" {...form.register('workplaceType')}>
              {JOB_WORKPLACE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Experience required (years)" htmlFor="job-exp" optional error={errors.experienceRequired?.message}>
            <Input id="job-exp" type="number" min={0} max={40} placeholder="0" {...form.register('experienceRequired')} />
          </Field>
          <Field label="Education qualification" htmlFor="job-edu" optional>
            <Select id="job-edu" {...form.register('education')}>
              <option value="">No specific requirement</option>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </Select>
          </Field>
        </CardContent>
      </Card>

      {/* Salary */}
      <Card>
        <CardHeader><CardTitle>Salary</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Minimum salary (₹/month)" htmlFor="job-sal-min" optional error={errors.salaryMin?.message}>
            <Input id="job-sal-min" type="number" inputMode="numeric" min={0} placeholder="e.g. 18000" {...form.register('salaryMin')} />
          </Field>
          <Field label="Maximum salary (₹/month)" htmlFor="job-sal-max" optional error={errors.salaryMax?.message}>
            <Input id="job-sal-max" type="number" inputMode="numeric" min={0} placeholder="e.g. 28000" {...form.register('salaryMax')} />
          </Field>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader><CardTitle>Location</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="City" htmlFor="job-city" error={errors.city?.message}>
            <Input id="job-city" placeholder="e.g. Hyderabad" {...form.register('city')} />
          </Field>
          <Field label="State" htmlFor="job-state">
            <Select id="job-state" {...form.register('state')}>
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="Area / locality" htmlFor="job-area" optional>
            <Input id="job-area" placeholder="e.g. Ameerpet" {...form.register('area')} />
          </Field>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader><CardTitle>Required skills</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="e.g. Electrical wiring, Fan repair..."
              value={skillDraft}
              onChange={(e) => setSkillDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
              aria-label="Add a required skill"
            />
            <Button type="button" variant="secondary" onClick={addSkill} className="shrink-0">
              <Plus className="h-4 w-4" aria-hidden />
              Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm font-medium text-navy">
                  {skill}
                  <button
                    type="button"
                    onClick={() => setSkills((prev) => prev.filter((s) => s !== skill))}
                    className="rounded-full p-0.5 hover:bg-red-100 hover:text-red-600"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional */}
      <Card>
        <CardHeader><CardTitle>Additional information</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Application deadline" htmlFor="job-deadline" optional>
            <Input id="job-deadline" type="date" {...form.register('deadline')} />
          </Field>
          <Field label="Contact information" htmlFor="job-contact" optional hint="Shown to applicants">
            <Input id="job-contact" placeholder="Phone number or email" {...form.register('contactInfo')} />
          </Field>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="submit" size="lg" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
