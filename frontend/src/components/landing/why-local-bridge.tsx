import { MapPinned, IdCard, MessagesSquare, Building2, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
  {
    title: 'Local job opportunities',
    description: 'Openings surfaced for your city and area, so you spend less time travelling and more time earning.',
    icon: MapPinned,
  },
  {
    title: 'Professional worker profiles',
    description: 'A structured profile for your skills, experience, and preferred work, presentable to any employer.',
    icon: IdCard,
  },
  {
    title: 'Direct employer connections',
    description: 'Reach the shop owner or contractor directly, without layers in between.',
    icon: MessagesSquare,
  },
  {
    title: 'Opportunities across multiple industries',
    description: 'Trades, retail, delivery, field sales, and allied professions in one place.',
    icon: Building2,
  },
  {
    title: 'Designed for every skilled professional',
    description: 'Phone-first onboarding, local language support, and an interface built for real working conditions.',
    icon: ShieldCheck,
  },
];

export function WhyLocalBridge() {
  return (
    <section id="why" className="container-page py-16 sm:py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand-dark">Why choose us</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">Why Local Bridge?</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
            Most job platforms are built for desk roles and long resumes. Local Bridge is built for the people who actually keep neighbourhoods running, and for the businesses that hire them.
          </p>
          <ul className="mt-8 space-y-5">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-brand-faint text-emerald-brand-dark">
                  <item.icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-navy">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
