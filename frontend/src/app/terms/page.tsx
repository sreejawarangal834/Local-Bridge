import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';

export const metadata = { title: 'Terms and Conditions' };

const CONTENT = [
  {
    heading: 'Using Local Bridge',
    body: 'Local Bridge connects skilled professionals with employers. By creating an account you confirm that the information you provide about yourself is accurate and current.',
  },
  {
    heading: 'Accounts',
    body: 'Accounts are tied to your verified mobile number. You are responsible for keeping access to that number secure. A single account may hold both worker and employer capabilities.',
  },
  {
    heading: 'Employer obligations',
    body: 'Employers must publish truthful job details including fair pay ranges and lawful working conditions. Listings that misrepresent roles or discriminate unlawfully will be removed.',
  },
  {
    heading: 'Sample data',
    body: 'Job and business listings marked as samples are illustrative demo entries provided while the platform is in early rollout. They do not represent real employers or offers.',
  },
  {
    heading: 'Contact',
    body: 'Questions about these terms can be sent to legal@localbridge.in.',
  },
];

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-3xl py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-navy">Terms and Conditions</h1>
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
