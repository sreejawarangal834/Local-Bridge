'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useWorkerProfile, useSavePublicProfileField, toErrorMessage } from '@/lib/auth';
import { EMPLOYMENT_TYPES, AVAILABILITY_STATES, SALARY_PERIODS, STATES } from '@/lib/types';

type FormValues = {
  preferredLocation: string;
  preferredLocations: string;
  area: string;
  state: string;
  willingToRelocate: boolean;
  preferredEmploymentType: string;
  availability: string;
  availableFrom: string;
  expectedSalaryMin: string;
  expectedSalaryMax: string;
  salaryPeriod: string;
};

export default function PreferencesPage() {
  const { data: profileData } = useWorkerProfile();
  const save = useSavePublicProfileField();

  const form = useForm<FormValues>({
    defaultValues: {
      preferredLocation: '',
      preferredLocations: '',
      area: '',
      state: 'Telangana',
      willingToRelocate: false,
      preferredEmploymentType: '',
      availability: '',
      availableFrom: '',
      expectedSalaryMin: '',
      expectedSalaryMax: '',
      salaryPeriod: 'monthly',
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (profileData) {
      reset({
        preferredLocation: profileData.preferredLocation ?? '',
        preferredLocations: profileData.preferredLocations?.join(', ') ?? '',
        area: profileData.area ?? '',
        state: 'Telangana',
        willingToRelocate: profileData.willingToRelocate ?? false,
        preferredEmploymentType: profileData.preferredEmploymentType ?? '',
        availability: profileData.availability ?? '',
        availableFrom: profileData.availableFrom ? profileData.availableFrom.slice(0, 10) : '',
        expectedSalaryMin: profileData.expectedSalaryMin?.toString() ?? '',
        expectedSalaryMax: profileData.expectedSalaryMax?.toString() ?? '',
        salaryPeriod: profileData.salaryPeriod ?? 'monthly',
      });
    }
  }, [profileData, reset]);

  const availability = form.watch('availability');

  const onSubmit = async (values: FormValues) => {
    const locations = values.preferredLocations
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await save.mutateAsync({
      preferredLocation: values.preferredLocation || undefined,
      preferredLocations: locations,
      area: values.area || undefined,
      willingToRelocate: values.willingToRelocate,
      preferredEmploymentType: values.preferredEmploymentType || undefined,
      availability: values.availability || undefined,
      availableFrom: values.availableFrom || undefined,
      expectedSalaryMin: values.expectedSalaryMin ? parseInt(values.expectedSalaryMin, 10) : undefined,
      expectedSalaryMax: values.expectedSalaryMax ? parseInt(values.expectedSalaryMax, 10) : undefined,
      salaryPeriod: values.salaryPeriod || undefined,
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Preferences</h1>
        <Button type="submit" loading={save.isPending}>
          <Save className="h-4 w-4" aria-hidden />
          Save preferences
        </Button>
      </div>

      {save.isSuccess && <p className="rounded-xl bg-emerald-brand-faint px-4 py-2.5 text-sm text-emerald-brand-dark">Preferences saved.</p>}
      {save.isError && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600" role="alert">{toErrorMessage(save.error, 'Could not save.')}</p>}

      <Card>
        <CardHeader><CardTitle>Location</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Primary preferred location" htmlFor="pref-loc" optional>
            <Input id="pref-loc" placeholder="e.g. Hyderabad" {...form.register('preferredLocation')} />
          </Field>
          <Field label="Area / locality" htmlFor="pref-area" optional>
            <Input id="pref-area" placeholder="e.g. Ameerpet" {...form.register('area')} />
          </Field>
          <Field label="Additional preferred locations" htmlFor="pref-locs" optional hint="Comma-separated">
            <Input id="pref-locs" placeholder="Secunderabad, Kukatpally" {...form.register('preferredLocations')} />
          </Field>
          <div className="flex items-center gap-2 pt-5">
            <input type="checkbox" id="pref-relocate" {...form.register('willingToRelocate')} className="rounded border-line" />
            <label htmlFor="pref-relocate" className="text-sm font-medium text-navy">Willing to relocate</label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Job preferences</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Preferred employment type" htmlFor="pref-type" optional>
            <Select id="pref-type" {...form.register('preferredEmploymentType')}>
              <option value="">No preference</option>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Availability" htmlFor="pref-avail" optional>
            <Select id="pref-avail" {...form.register('availability')}>
              <option value="">Choose availability</option>
              {AVAILABILITY_STATES.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </Select>
          </Field>
          {availability === 'from-date' && (
            <Field label="Available from" htmlFor="pref-from">
              <Input id="pref-from" type="date" {...form.register('availableFrom')} />
            </Field>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Salary expectations</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Field label="Minimum (₹)" htmlFor="pref-sal-min" optional>
            <Input id="pref-sal-min" inputMode="numeric" placeholder="e.g. 18000" {...form.register('expectedSalaryMin')} />
          </Field>
          <Field label="Maximum (₹)" htmlFor="pref-sal-max" optional>
            <Input id="pref-sal-max" inputMode="numeric" placeholder="e.g. 28000" {...form.register('expectedSalaryMax')} />
          </Field>
          <Field label="Period" htmlFor="pref-sal-period">
            <Select id="pref-sal-period" {...form.register('salaryPeriod')}>
              {SALARY_PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </Select>
          </Field>
        </CardContent>
      </Card>
    </form>
  );
}
