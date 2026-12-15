'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, HardHat, Building2, ArrowRight, ArrowLeft, Briefcase } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { OtpInput } from '@/components/ui/otp-input';
import { Badge } from '@/components/ui/badge';
import {
  useSendOtp,
  useVerifyOtp,
  useRegister,
  toErrorMessage,
} from '@/lib/auth';
import {
  personalInfoSchema,
  workerProfileSchema,
  businessProfileSchema,
  type PersonalInfoValues,
  type WorkerProfileValues,
  type BusinessProfileValues,
} from '@/lib/validation';
import { LANGUAGES, STATES, EMPLOYMENT_TYPES, PROFESSION_CATEGORIES } from '@/lib/types';
import { cn } from '@/lib/utils';

type AccountType = 'worker' | 'employer';
type Step = 0 | 1 | 2 | 3;

const STEP_LABELS = ['Account type', 'Personal info', 'Verify mobile', 'Profile setup'];

function RegisterPageInner() {
  const params = useSearchParams();
  const router = useRouter();

  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();
  const register = useRegister();

  const [step, setStep] = useState<Step>(0);
  const [accountType, setAccountType] = useState<AccountType | null>(
    params.get('type') === 'employer' || params.get('type') === 'worker'
      ? (params.get('type') as AccountType)
      : null,
  );
  const [otp, setOtp] = useState('');
  const [flowError, setFlowError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [workerSkills, setWorkerSkills] = useState<string[]>([]);
  const [skillDraft, setSkillDraft] = useState('');

  const personalForm = useForm<PersonalInfoValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      email: '',
      preferredLanguage: 'en',
      city: '',
      state: 'Telangana',
    },
    mode: 'onBlur',
  });

  const workerForm = useForm<WorkerProfileValues>({
    resolver: zodResolver(workerProfileSchema),
    defaultValues: {
      profession: '',
      skills: [],
      experienceYears: 0,
      preferredEmploymentType: 'full-time',
      preferredLocation: '',
    },
    mode: 'onBlur',
  });

  const businessForm = useForm<BusinessProfileValues>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessName: '',
      businessCategory: '',
      city: personalForm.getValues('city') || '',
      state: 'Telangana',
      address: '',
      employerDesignation: '',
    },
    mode: 'onBlur',
  });

  useEffect(() => {
    if (businessForm.getValues('city') === '' && personalForm.getValues('city')) {
      businessForm.setValue('city', personalForm.getValues('city'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const startCooldown = () => {
    setCooldown(60);
    const timer = setInterval(() => {
      setCooldown((value) => {
        if (value <= 1) {
          clearInterval(timer);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
  };

  const phoneValue = personalForm.watch('phoneNumber');
  const normalizedPhone = useMemo(
    () => phoneValue.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''),
    [phoneValue],
  );

  const requestOtp = async () => {
    setFlowError(null);
    try {
      await sendOtp.mutateAsync(normalizedPhone);
      setOtp('');
      startCooldown();
    } catch (error) {
      setFlowError(toErrorMessage(error, 'Could not send the OTP. Please try again.'));
    }
  };

  const goToVerification = async () => {
    const valid = await personalForm.trigger();
    if (!valid) return;
    if (!accountType) {
      setFlowError('Choose whether you are joining as a worker or an employer.');
      setStep(0);
      return;
    }
    setStep(2);
    await requestOtp();
  };

  const submitOtp = async () => {
    setFlowError(null);
    if (otp.length !== 6) {
      setFlowError('Enter the six-digit code sent to your mobile.');
      return;
    }
    try {
      await verifyOtp.mutateAsync({ phoneNumber: normalizedPhone, code: otp });
      setStep(3);
    } catch (error) {
      setFlowError(toErrorMessage(error, 'That code did not match. Please try again.'));
    }
  };

  const finishRegistration = async (options?: { skipped?: boolean }) => {
    setFlowError(null);
    const values = personalForm.getValues();
    const payload = {
      fullName: values.fullName,
      phoneNumber: normalizedPhone,
      email: values.email ? values.email : undefined,
      preferredLanguage: values.preferredLanguage,
      city: values.city,
      state: values.state,
      ...(accountType === 'worker' && !options?.skipped
        ? {
            initialWorkerProfile: (() => {
              const worker = workerForm.getValues();
              return {
                profession: worker.profession,
                skills: workerSkills,
                experienceYears: Number(worker.experienceYears),
                preferredEmploymentType: worker.preferredEmploymentType,
                preferredLocation: worker.preferredLocation,
              };
            })(),
          }
        : {}),
      ...(accountType === 'employer' && !options?.skipped
        ? {
            initialBusinessProfile: (() => {
              const business = businessForm.getValues();
              return {
                businessName: business.businessName,
                businessCategory: business.businessCategory,
                city: business.city,
                state: business.state,
                address: business.address || undefined,
                employerDesignation: business.employerDesignation,
              };
            })(),
          }
        : {}),
    };

    try {
      await register.mutateAsync(payload);
      router.push('/dashboard');
    } catch (error) {
      setFlowError(toErrorMessage(error, 'Could not complete registration. Please try again.'));
    }
  };

  const submitProfileStep = async () => {
    setFlowError(null);
    if (accountType === 'worker') {
      const valid = await workerForm.trigger();
      if (!valid) return;
    } else if (accountType === 'employer') {
      const valid = await businessForm.trigger();
      if (!valid) return;
    }
    await finishRegistration();
  };

  const devCode = sendOtp.data?.devCode;

  return (
    <>
      <SiteHeader />
      <main className="container-page flex justify-center py-12 sm:py-16">
        <div className="w-full max-w-xl">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
            <h1 className="text-xl font-semibold tracking-tight text-navy">Create your account</h1>
            <p className="mt-2 text-sm text-ink-muted">
              Join Local Bridge in under two minutes. You can add worker or employer capabilities at any time.
            </p>

            <ol className="mt-6 flex items-center gap-2" aria-label="Registration progress">
              {STEP_LABELS.map((label, index) => (
                <li key={label} className="flex flex-1 items-center gap-2">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                      index < step
                        ? 'border-emerald-brand bg-emerald-brand text-white'
                        : index === step
                          ? 'border-navy bg-navy text-white'
                          : 'border-line bg-white text-ink-muted',
                    )}
                    aria-current={index === step ? 'step' : undefined}
                  >
                    {index < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : index + 1}
                  </span>
                  <span className={cn('hidden text-xs font-medium sm:block', index === step ? 'text-navy' : 'text-ink-muted')}>
                    {label}
                  </span>
                  {index < STEP_LABELS.length - 1 ? <span className="h-px flex-1 bg-line" aria-hidden /> : null}
                </li>
              ))}
            </ol>

            {flowError ? (
              <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
                {flowError}
              </p>
            ) : null}

            {step === 0 ? (
              <div className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <AccountTypeCard
                    selected={accountType === 'worker'}
                    onSelect={() => setAccountType('worker')}
                    icon={<HardHat className="h-6 w-6" aria-hidden />}
                    title="I am a Worker"
                    points={['Find local jobs.', 'Showcase my skills.', 'Build my professional profile.']}
                  />
                  <AccountTypeCard
                    selected={accountType === 'employer'}
                    onSelect={() => setAccountType('employer')}
                    icon={<Building2 className="h-6 w-6" aria-hidden />}
                    title="I am an Employer"
                    points={['Post job openings.', 'Discover skilled workers.', 'Manage applications.']}
                  />
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Your choice sets up the matching profile first. You can enable the other capability later from your dashboard, and use both sides with one account.
                </p>
                <Button
                  className="w-full"
                  disabled={!accountType}
                  onClick={() => (accountType ? setStep(1) : setFlowError('Choose an account type to continue.'))}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            ) : null}

            {step === 1 ? (
              <form
                className="mt-6 grid gap-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void goToVerification();
                }}
              >
                <Field
                  label="Full name"
                  htmlFor="reg-fullname"
                  className="sm:col-span-2"
                  error={personalForm.formState.errors.fullName?.message}
                >
                  <Input id="reg-fullname" autoComplete="name" {...personalForm.register('fullName')} />
                </Field>
                <Field
                  label="Mobile number"
                  htmlFor="reg-phone"
                  error={personalForm.formState.errors.phoneNumber?.message}
                >
                  <Input id="reg-phone" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" {...personalForm.register('phoneNumber')} />
                </Field>
                <Field label="Email address" htmlFor="reg-email" optional error={personalForm.formState.errors.email?.message}>
                  <Input id="reg-email" type="email" autoComplete="email" {...personalForm.register('email')} />
                </Field>
                <Field label="Preferred language" htmlFor="reg-language" error={personalForm.formState.errors.preferredLanguage?.message}>
                  <Select id="reg-language" {...personalForm.register('preferredLanguage')}>
                    {LANGUAGES.map((language) => (
                      <option key={language.value} value={language.value}>
                        {language.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="City" htmlFor="reg-city" error={personalForm.formState.errors.city?.message}>
                  <Input id="reg-city" autoComplete="address-level2" {...personalForm.register('city')} />
                </Field>
                <Field label="State" htmlFor="reg-state" className="sm:col-span-2" error={personalForm.formState.errors.state?.message}>
                  <Select id="reg-state" {...personalForm.register('state')}>
                    {STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="sm:col-span-2 mt-2 flex items-center justify-between gap-3">
                  <Button type="button" variant="ghost" onClick={() => setStep(0)}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Back
                  </Button>
                  <Button type="submit" loading={sendOtp.isPending}>
                    Verify mobile
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </form>
            ) : null}

            {step === 2 ? (
              <div className="mt-6 space-y-5">
                <p className="text-sm text-ink-muted">
                  Code sent to <span className="font-medium text-navy">{normalizedPhone}</span>.
                  {devCode ? (
                    <span className="mt-2 block rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                      Development mode: your code is <strong className="tracking-widest">{devCode}</strong>.
                    </span>
                  ) : null}
                </p>
                <OtpInput value={otp} onChange={setOtp} onComplete={() => void submitOtp()} invalid={Boolean(flowError)} disabled={verifyOtp.isPending} ariaLabel="Registration OTP code" />
                <Button className="w-full" onClick={() => void submitOtp()} loading={verifyOtp.isPending}>
                  Verify code
                </Button>
                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    className="font-medium text-emerald-brand-dark hover:underline disabled:text-ink-muted disabled:no-underline"
                    onClick={() => void requestOtp()}
                    disabled={cooldown > 0 || sendOtp.isPending}
                  >
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                  </button>
                  <button type="button" className="text-ink-muted hover:text-navy" onClick={() => setStep(1)}>
                    Edit details
                  </button>
                </div>
              </div>
            ) : null}

            {step === 3 && accountType === 'worker' ? (
              <form
                className="mt-6 grid gap-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitProfileStep();
                }}
              >
                <Field label="Profession" htmlFor="worker-profession" className="sm:col-span-2" error={workerForm.formState.errors.profession?.message}>
                  <Select id="worker-profession" {...workerForm.register('profession')}>
                    <option value="">Choose your profession</option>
                    {PROFESSION_CATEGORIES.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Skills" htmlFor="worker-skills" className="sm:col-span-2" hint="Press Enter to add">
                  <Input
                    id="worker-skills"
                    placeholder="e.g. household wiring"
                    value={skillDraft}
                    onChange={(event) => setSkillDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        const skill = skillDraft.trim();
                        if (skill && !workerSkills.includes(skill) && workerSkills.length < 12) {
                          setWorkerSkills((skills) => [...skills, skill]);
                        }
                        setSkillDraft('');
                      }
                    }}
                  />
                  {workerSkills.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {workerSkills.map((skill) => (
                        <li key={skill}>
                          <Badge tone="emerald">
                            {skill}
                            <button
                              type="button"
                              aria-label={`Remove ${skill}`}
                              className="ml-1 rounded-full px-1 hover:bg-emerald-brand/10"
                              onClick={() => setWorkerSkills((skills) => skills.filter((item) => item !== skill))}
                            >
                              ×
                            </button>
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </Field>
                <Field label="Experience (years)" htmlFor="worker-experience" error={workerForm.formState.errors.experienceYears?.message}>
                  <Input id="worker-experience" inputMode="numeric" type="number" min={0} max={60} {...workerForm.register('experienceYears')} />
                </Field>
                <Field label="Preferred employment type" htmlFor="worker-employment" error={workerForm.formState.errors.preferredEmploymentType?.message}>
                  <Select id="worker-employment" {...workerForm.register('preferredEmploymentType')}>
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Preferred work location" htmlFor="worker-location" className="sm:col-span-2" error={workerForm.formState.errors.preferredLocation?.message}>
                  <Input id="worker-location" placeholder="e.g. Hyderabad" {...workerForm.register('preferredLocation')} />
                </Field>
                <div className="sm:col-span-2 mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Back
                  </Button>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button type="button" variant="secondary" onClick={() => void finishRegistration({ skipped: true })} loading={register.isPending}>
                      Skip for now
                    </Button>
                    <Button type="submit" loading={register.isPending}>
                      Create my profile
                    </Button>
                  </div>
                </div>
              </form>
            ) : null}

            {step === 3 && accountType === 'employer' ? (
              <form
                className="mt-6 grid gap-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitProfileStep();
                }}
              >
                <Field label="Business name" htmlFor="business-name" className="sm:col-span-2" error={businessForm.formState.errors.businessName?.message}>
                  <Input id="business-name" placeholder="e.g. Sri Sai Electricals" {...businessForm.register('businessName')} />
                </Field>
                <Field label="Business category" htmlFor="business-category" error={businessForm.formState.errors.businessCategory?.message}>
                  <Select id="business-category" {...businessForm.register('businessCategory')}>
                    <option value="">Choose a category</option>
                    {PROFESSION_CATEGORIES.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.label}
                      </option>
                    ))}
                    <option value="other">Other</option>
                  </Select>
                </Field>
                <Field label="Business location (city)" htmlFor="business-city" error={businessForm.formState.errors.city?.message}>
                  <Input id="business-city" {...businessForm.register('city')} />
                </Field>
                <Field label="State" htmlFor="business-state" className="sm:col-span-2" error={businessForm.formState.errors.state?.message}>
                  <Select id="business-state" {...businessForm.register('state')}>
                    {STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Address" htmlFor="business-address" optional className="sm:col-span-2" error={businessForm.formState.errors.address?.message}>
                  <Input id="business-address" placeholder="Street, area, landmark" {...businessForm.register('address')} />
                </Field>
                <Field label="Your designation" htmlFor="business-designation" className="sm:col-span-2" error={businessForm.formState.errors.employerDesignation?.message}>
                  <Input id="business-designation" placeholder="e.g. Owner, Manager" {...businessForm.register('employerDesignation')} />
                </Field>
                <div className="sm:col-span-2 mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Back
                  </Button>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button type="button" variant="secondary" onClick={() => void finishRegistration({ skipped: true })} loading={register.isPending}>
                      Skip for now
                    </Button>
                    <Button type="submit" loading={register.isPending}>
                      Create business profile
                    </Button>
                  </div>
                </div>
              </form>
            ) : null}
          </div>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Already registered?{' '}
            <Link href="/login" className="font-medium text-emerald-brand-dark hover:underline">
              Log in instead
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}

function AccountTypeCard({
  selected,
  onSelect,
  icon,
  title,
  points,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  points: string[];
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'flex h-full flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-all',
        selected
          ? 'border-emerald-brand bg-emerald-brand-faint shadow-card'
          : 'border-line bg-white hover:border-navy/30 hover:shadow-card',
      )}
    >
      <span
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-xl',
          selected ? 'bg-emerald-brand text-white' : 'bg-navy-faint text-navy',
        )}
      >
        {icon}
      </span>
      <span className="flex items-center gap-2">
        <span className="text-base font-semibold text-navy">{title}</span>
        {selected ? <Check className="h-4 w-4 text-emerald-brand-dark" aria-hidden /> : null}
      </span>
      <ul className="space-y-1.5 text-sm text-ink-muted">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-brand-dark" aria-hidden />
            {point}
          </li>
        ))}
      </ul>
    </button>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterPageInner />
    </Suspense>
  );
}
