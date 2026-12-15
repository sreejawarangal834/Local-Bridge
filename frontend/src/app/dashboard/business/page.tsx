'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSession, useBusinessProfile, useSaveBusinessProfile } from '@/lib/auth';
import { businessProfileSchema, type BusinessProfileValues } from '@/lib/validation';
import { PROFESSION_CATEGORIES, STATES } from '@/lib/types';

export default function BusinessProfilePage() {
  const session = useSession();
  const businessQuery = useBusinessProfile();
  const saveBusiness = useSaveBusinessProfile();

  const form = useForm<BusinessProfileValues>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessName: '',
      businessCategory: '',
      city: '',
      state: 'Telangana',
      address: '',
      employerDesignation: '',
    },
  });

  useEffect(() => {
    const profile = businessQuery.data;
    if (profile) {
      form.reset({
        businessName: profile.businessName ?? '',
        businessCategory: profile.businessCategory ?? '',
        city: profile.city ?? '',
        state: profile.state ?? 'Telangana',
        address: profile.address ?? '',
        employerDesignation: profile.employerDesignation ?? '',
      });
    }
  }, [businessQuery.data, form]);

  if (session.isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="container-page py-16">
          <div className="h-8 w-64 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        </main>
      </>
    );
  }

  if (!session.data?.hasBusinessProfile) {
    return (
      <>
        <SiteHeader />
        <main className="container-page py-16">
          <Card>
            <CardContent className="space-y-3">
              <h1 className="text-lg font-semibold text-navy">No business profile yet</h1>
              <p className="text-sm text-ink-muted">
                Finish the employer onboarding step, or create a business profile now.
              </p>
              <Link href="/register?type=employer">
                <Button>Create business profile</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-3xl py-10 sm:py-12">
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to dashboard
        </Link>
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Business profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={form.handleSubmit(async (values) => {
                await saveBusiness.mutateAsync(values);
              })}
            >
              <Field label="Business name" htmlFor="biz-name" className="sm:col-span-2" error={form.formState.errors.businessName?.message}>
                <Input id="biz-name" {...form.register('businessName')} />
              </Field>
              <Field label="Business category" htmlFor="biz-category" error={form.formState.errors.businessCategory?.message}>
                <Select id="biz-category" {...form.register('businessCategory')}>
                  <option value="">Choose a category</option>
                  {PROFESSION_CATEGORIES.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.label}
                    </option>
                  ))}
                  <option value="other">Other</option>
                </Select>
              </Field>
              <Field label="City" htmlFor="biz-city" error={form.formState.errors.city?.message}>
                <Input id="biz-city" {...form.register('city')} />
              </Field>
              <Field label="State" htmlFor="biz-state" className="sm:col-span-2" error={form.formState.errors.state?.message}>
                <Select id="biz-state" {...form.register('state')}>
                  {STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Address" htmlFor="biz-address" optional className="sm:col-span-2" error={form.formState.errors.address?.message}>
                <Input id="biz-address" {...form.register('address')} />
              </Field>
              <Field label="Your designation" htmlFor="biz-designation" className="sm:col-span-2" error={form.formState.errors.employerDesignation?.message}>
                <Input id="biz-designation" {...form.register('employerDesignation')} />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" loading={saveBusiness.isPending}>
                  Save changes
                </Button>
                {saveBusiness.isSuccess ? (
                  <p className="mt-2 text-sm text-emerald-brand-dark">Business profile saved.</p>
                ) : null}
                {saveBusiness.isError ? (
                  <p className="mt-2 text-sm text-red-600" role="alert">
                    Could not save your business profile. Please try again.
                  </p>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
