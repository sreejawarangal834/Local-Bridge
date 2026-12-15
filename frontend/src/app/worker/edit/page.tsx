'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  useWorkerProfile,
  useSaveWorkerProfile,
  useUpdateUser,
  useSession,
  useUploadImage,
  useSavePublicProfileField,
  toErrorMessage,
} from '@/lib/auth';
import {
  PROFESSION_CATEGORIES,
  EMPLOYMENT_STATUSES,
  EDUCATION_LEVELS,
  LANGUAGES,
} from '@/lib/types';

const schema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  city: z.string().min(2, 'Enter your city'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  headline: z.string().max(120).optional().or(z.literal('')),
  professionalSummary: z.string().max(2000).optional().or(z.literal('')),
  profession: z.string().optional().or(z.literal('')),
  employmentStatus: z.string().optional().or(z.literal('')),
  highestEducation: z.string().optional().or(z.literal('')),
  area: z.string().max(80).optional().or(z.literal('')),
  profileVisibility: z.enum(['public', 'private']),
  preferredLanguage: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function EditProfilePage() {
  const { data: session } = useSession();
  const { data: profileData } = useWorkerProfile();
  const saveWorker = useSavePublicProfileField();
  const updateUser = useUpdateUser();
  const uploadImage = useUploadImage();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      city: '',
      email: '',
      headline: '',
      professionalSummary: '',
      profession: '',
      employmentStatus: '',
      highestEducation: '',
      area: '',
      profileVisibility: 'public',
      preferredLanguage: 'en',
    },
  });

  const { reset, formState: { errors, isDirty, isSubmitting } } = form;

  useEffect(() => {
    if (session && profileData) {
      reset({
        fullName: session.fullName ?? '',
        city: session.city ?? '',
        email: session.email ?? '',
        headline: profileData.headline ?? '',
        professionalSummary: profileData.professionalSummary ?? '',
        profession: profileData.profession ?? '',
        employmentStatus: profileData.employmentStatus ?? '',
        highestEducation: profileData.highestEducation ?? '',
        area: profileData.area ?? '',
        profileVisibility: (profileData.profileVisibility as 'public' | 'private') ?? 'public',
        preferredLanguage: session.preferredLanguage ?? 'en',
      });
    }
  }, [session, profileData, reset]);

  const onSubmit = async (values: FormValues) => {
    await Promise.all([
      updateUser.mutateAsync({
        fullName: values.fullName,
        city: values.city,
        email: values.email || undefined,
        preferredLanguage: values.preferredLanguage,
      }),
      saveWorker.mutateAsync({
        headline: values.headline || undefined,
        professionalSummary: values.professionalSummary || undefined,
        profession: values.profession || undefined,
        employmentStatus: values.employmentStatus || undefined,
        highestEducation: values.highestEducation || undefined,
        area: values.area || undefined,
        profileVisibility: values.profileVisibility,
      }),
    ]);
  };

  const handlePhotoChange = async (file: File) => {
    const result = await uploadImage.mutateAsync(file);
    await saveWorker.mutateAsync({ profileImageUrl: result.url });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Edit Profile</h1>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty && !isSubmitting}>
          <Save className="h-4 w-4" aria-hidden />
          Save changes
        </Button>
      </div>

      {(saveWorker.isSuccess || updateUser.isSuccess) && (
        <p className="rounded-xl bg-emerald-brand-faint px-4 py-2.5 text-sm text-emerald-brand-dark">
          Profile saved successfully.
        </p>
      )}
      {(saveWorker.isError || updateUser.isError) && (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600" role="alert">
          {toErrorMessage(saveWorker.error ?? updateUser.error, 'Could not save changes.')}
        </p>
      )}

      {/* Profile photo */}
      <Card>
        <CardHeader><CardTitle>Profile photograph</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-line bg-navy-faint">
            {profileData?.profileImageUrl ? (
              <img
                src={`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000'}${profileData.profileImageUrl}`}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-ink-muted">
                <Camera className="h-6 w-6" aria-hidden />
              </span>
            )}
          </div>
          <div className="space-y-2">
            <label
              htmlFor="photo-upload"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:bg-navy-faint"
            >
              <Camera className="h-4 w-4" aria-hidden />
              {uploadImage.isPending ? 'Uploading…' : 'Upload photo'}
            </label>
            <input
              id="photo-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoChange(file);
              }}
            />
            <p className="text-xs text-ink-muted">JPEG, PNG, or WebP · Max 5 MB</p>
            {uploadImage.isError && (
              <p className="text-xs text-red-600" role="alert">
                {toErrorMessage(uploadImage.error, 'Upload failed.')}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Personal information */}
      <Card>
        <CardHeader><CardTitle>Personal information</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="edit-name" error={errors.fullName?.message} className="sm:col-span-2">
            <Input id="edit-name" {...form.register('fullName')} />
          </Field>
          <Field label="City" htmlFor="edit-city" error={errors.city?.message}>
            <Input id="edit-city" {...form.register('city')} />
          </Field>
          <Field label="Area / locality" htmlFor="edit-area" optional error={errors.area?.message}>
            <Input id="edit-area" placeholder="e.g. Ameerpet" {...form.register('area')} />
          </Field>
          <Field label="Email address" htmlFor="edit-email" optional error={errors.email?.message}>
            <Input id="edit-email" type="email" {...form.register('email')} />
          </Field>
          <Field label="Preferred language" htmlFor="edit-language">
            <Select id="edit-language" {...form.register('preferredLanguage')}>
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>{lang.label}</option>
              ))}
            </Select>
          </Field>
        </CardContent>
      </Card>

      {/* Professional information */}
      <Card>
        <CardHeader><CardTitle>Professional information</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Professional headline" htmlFor="edit-headline" optional error={errors.headline?.message} className="sm:col-span-2">
            <Input id="edit-headline" placeholder="e.g. Experienced Electrician | Residential & Commercial" {...form.register('headline')} />
          </Field>
          <Field label="About me / Professional summary" htmlFor="edit-summary" optional className="sm:col-span-2">
            <textarea
              id="edit-summary"
              rows={4}
              placeholder="Describe your work, strengths, and what makes you a good hire…"
              className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25"
              {...form.register('professionalSummary')}
            />
          </Field>
          <Field label="Primary profession" htmlFor="edit-profession" optional>
            <Select id="edit-profession" {...form.register('profession')}>
              <option value="">Choose your profession</option>
              {PROFESSION_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>{cat.label}</option>
              ))}
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="Employment status" htmlFor="edit-status" optional>
            <Select id="edit-status" {...form.register('employmentStatus')}>
              <option value="">Choose status</option>
              {EMPLOYMENT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Highest education" htmlFor="edit-education" optional>
            <Select id="edit-education" {...form.register('highestEducation')}>
              <option value="">Choose education level</option>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </Select>
          </Field>
          <Field label="Profile visibility" htmlFor="edit-visibility">
            <Select id="edit-visibility" {...form.register('profileVisibility')}>
              <option value="public">Public – visible to employers</option>
              <option value="private">Private – hidden from employers</option>
            </Select>
          </Field>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" loading={isSubmitting} disabled={!isDirty && !isSubmitting}>
          <Save className="h-4 w-4" aria-hidden />
          Save all changes
        </Button>
      </div>
    </form>
  );
}
