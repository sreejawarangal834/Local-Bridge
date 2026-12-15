import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = { title: 'Help and Support' };

const FAQS = [
  {
    q: 'How do I create an account?',
    a: 'Tap Get Started, choose whether you are joining as a worker or an employer, enter your details, and verify your mobile number with the six-digit code we send you.',
  },
  {
    q: 'Do I need separate accounts for worker and employer modes?',
    a: 'No. One verified mobile number gives you a single account, and you can add the other capability later from your dashboard.',
  },
  {
    q: 'Why do some jobs say Sample?',
    a: 'Local Bridge is rolling out starting with Telangana. Sample listings are clearly labelled demo entries shown until real employers publish openings.',
  },
  {
    q: 'Where do Local Bridge jobs operate?',
    a: 'The initial release focuses on Telangana, with support designed in from day one for expansion across India.',
  },
];

export default function HelpPage() {
  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-3xl py-12" id="contact">
        <h1 className="text-2xl font-semibold tracking-tight text-navy">Help and Support</h1>
        <div className="mt-8 space-y-4">
          {FAQS.map((faq) => (
            <Card key={faq.q}>
              <CardHeader>
                <CardTitle>{faq.q}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-ink-muted">{faq.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-base font-semibold text-navy">Still need help?</h2>
          <p className="mt-2 text-sm text-ink-muted">
            Write to us at hello@localbridge.in and we will get back within two working days.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
