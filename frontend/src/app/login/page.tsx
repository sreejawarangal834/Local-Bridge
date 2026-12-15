'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PhoneCall, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { OtpInput } from '@/components/ui/otp-input';
import { useSendOtp, useVerifyOtp, toErrorMessage } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<'phone' | 'otp'>('phone');
  const [cooldown, setCooldown] = useState(0);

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

  const submitPhone = async () => {
    setError(null);
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, '').slice(-10))) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    try {
      await sendOtp.mutateAsync(phone);
      setStage('otp');
      setOtp('');
      startCooldown();
    } catch (mutationError) {
      setError(toErrorMessage(mutationError, 'Could not send the OTP. Please try again.'));
    }
  };

  const submitOtp = async () => {
    setError(null);
    if (otp.length !== 6) {
      setError('Enter the six-digit code sent to your mobile.');
      return;
    }
    try {
      const result = await verifyOtp.mutateAsync({ phoneNumber: phone, code: otp });
      const user = result.user;
      router.push(user.profileComplete ? '/dashboard' : '/register');
    } catch (mutationError) {
      setError(toErrorMessage(mutationError, 'That code did not match. Please try again.'));
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0) return;
    setError(null);
    try {
      await sendOtp.mutateAsync(phone);
      setOtp('');
      startCooldown();
    } catch (mutationError) {
      setError(toErrorMessage(mutationError, 'Could not resend the OTP. Please try again.'));
    }
  };

  const devCode = sendOtp.data?.devCode;

  return (
    <>
      <SiteHeader />
      <main className="container-page flex justify-center py-12 sm:py-16">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-navy">Log in to Local Bridge</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            We will send a six-digit verification code to your mobile number.
          </p>

          {stage === 'phone' ? (
            <form
              className="mt-6 space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                void submitPhone();
              }}
            >
              <Field label="Mobile number" htmlFor="login-phone" error={error ?? undefined}>
                <Input
                  id="login-phone"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoFocus
                />
              </Field>
              <Button type="submit" className="w-full" loading={sendOtp.isPending}>
                <PhoneCall className="h-4 w-4" aria-hidden />
                Send OTP
              </Button>
            </form>
          ) : (
            <div className="mt-6 space-y-5">
              <p className="text-sm text-ink-muted">
                Code sent to <span className="font-medium text-navy">{phone}</span>.{' '}
                {devCode ? (
                  <span className="block rounded-xl bg-amber-50 px-3 py-2 mt-2 text-xs text-amber-700">
                    Development mode: your code is <strong className="tracking-widest">{devCode}</strong>.
                  </span>
                ) : null}
              </p>
              <div>
                <OtpInput value={otp} onChange={setOtp} onComplete={() => void submitOtp()} invalid={Boolean(error)} disabled={verifyOtp.isPending} ariaLabel="Login OTP code" />
                {error ? (
                  <p className="mt-2 text-xs text-red-600" role="alert">
                    {error}
                  </p>
                ) : null}
              </div>
              <Button className="w-full" onClick={() => void submitOtp()} loading={verifyOtp.isPending}>
                <ShieldCheck className="h-4 w-4" aria-hidden />
                Verify and continue
              </Button>
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  className="font-medium text-emerald-brand-dark hover:underline disabled:text-ink-muted disabled:no-underline"
                  onClick={() => void resendOtp()}
                  disabled={cooldown > 0 || sendOtp.isPending}
                >
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                </button>
                <button
                  type="button"
                  className="text-ink-muted hover:text-navy"
                  onClick={() => {
                    setStage('phone');
                    setError(null);
                    setOtp('');
                  }}
                >
                  Change number
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 border-t border-line pt-5 text-sm text-ink-muted">
            New to Local Bridge?{' '}
            <Link href="/register" className="font-medium text-emerald-brand-dark hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
