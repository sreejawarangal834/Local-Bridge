import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';

const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'About Local Bridge',
    links: [
      { label: 'About Us', href: '/#about' },
      { label: 'How It Works', href: '/#how-it-works' },
      { label: 'Why Local Bridge', href: '/#why' },
    ],
  },
  {
    title: 'For Workers',
    links: [
      { label: 'Find Jobs', href: '/jobs' },
      { label: 'Create Your Profile', href: '/register?type=worker' },
      { label: 'Worker Dashboard', href: '/dashboard' },
    ],
  },
  {
    title: 'For Employers',
    links: [
      { label: 'Explore Businesses', href: '/businesses' },
      { label: 'Post a Job', href: '/register?type=employer' },
      { label: 'Employer Dashboard', href: '/dashboard' },
    ],
  },
  {
    title: 'Help and Support',
    links: [
      { label: 'Help Centre', href: '/help' },
      { label: 'Contact Us', href: '/help#contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms and Conditions', href: '/terms' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-navy text-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <p className="text-lg font-semibold">Local Bridge</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/70">
              Connecting Skills. Creating Opportunities. A professional platform for India skilled workforce and the businesses that hire them.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {[
                { label: 'Facebook', Icon: Facebook },
                { label: 'Instagram', Icon: Instagram },
                { label: 'LinkedIn', Icon: Linkedin },
                { label: 'Twitter', Icon: Twitter },
              ].map(({ label, Icon }) => (
                <span
                  key={label}
                  title={`${label} (coming soon)`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white/70"
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
              ))}
            </div>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-sm font-semibold text-white">{column.title}</p>
              <ul className="mt-3 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/70 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Local Bridge. Focused on Telangana, built for all of India.</p>
          <p>Contact: hello@localbridge.in</p>
        </div>
      </div>
    </footer>
  );
}
