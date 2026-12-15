import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';

export const metadata = { title: 'Privacy Policy' };

const CONTENT = [
  {
    heading: 'Information we collect',
    body: 'We collect your name, mobile number, optional email, preferred language, city, state, and profile details such as profession, skills, and experience. These details are used strictly to operate Local Bridge and connect you with relevant opportunities.',
  },
  {
    heading: 'How we use your information',
    body: 'Your profile information is shown to employers you interact with and is used to surface relevant job opportunities. We use your mobile number for account verification via OTP and important service messages only.',
  },
  {
    heading: 'What we never do',
    body: 'We do not sell your personal data. We do not share your phone number with employers before you apply or express interest. We do not store passwords in plain text, and OTP codes are stored only as secure hashes.',
  },
  {
    heading: 'Data retention and security',
    body: 'Sessions and verification codes expire automatically. We apply rate limits on OTP requests and protect authenticated endpoints. You may request deletion of your account data at any time.',
  },
  {
    heading: 'Contact',
    body: 'For privacy questions or data deletion requests, write to privacy@localbridge.in.',
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-3xl py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-navy">Privacy Policy</h1>
        <p className="mt-2 text-sm text-ink-muted">Last updated: December 2026</p>
        <div className="mt-8 space-y-8">
          {CONTENT.map((section) => (
            <section key={section.heading}>
              <h2 className="text-base font-semibold text-navy">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{section.body}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
