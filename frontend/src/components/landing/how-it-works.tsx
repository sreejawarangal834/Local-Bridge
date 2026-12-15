import { UserRoundPlus, Search, Handshake } from 'lucide-react';

const STEPS = [
  {
    title: 'Create Your Profile',
    description: 'Showcase your experience, skills, and location in a few minutes. No lengthy resumes needed.',
    icon: UserRoundPlus,
  },
  {
    title: 'Discover Opportunities',
    description: 'Find jobs matching your profession and location, filtered to your city or area.',
    icon: Search,
  },
  {
    title: 'Connect and Grow',
    description: 'Apply for opportunities and connect directly with employers who value your work.',
    icon: Handshake,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-line bg-white">
      <div className="container-page py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand-dark">Simple by design</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">How Local Bridge Works</h2>
        </div>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-cream p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white">
                  <step.icon className="h-5 w-5" aria-hidden />
                </span>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Step {index + 1}</p>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-navy">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
