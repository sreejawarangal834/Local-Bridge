'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, PlusCircle, Briefcase, Building2, Settings, FileText, MessageCircle, ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/employer', label: 'Overview', icon: LayoutDashboard },
  { href: '/employer/messages', label: 'Messages', icon: MessageCircle },
  { href: '/employer/work-offers', label: 'Work Offers', icon: ClipboardList },
  { href: '/employer/assignments', label: 'Assignments', icon: Briefcase },
  { href: '/employer/jobs/new', label: 'Post a Job', icon: PlusCircle },
  { href: '/employer/jobs', label: 'My Jobs', icon: Briefcase },
  { href: '/employer/applications', label: 'Applications', icon: FileText },
  { href: '/employer/profile', label: 'Business Profile', icon: Building2 },
  { href: '/employer/settings', label: 'Settings', icon: Settings },
];

export function EmployerSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <aside className={cn('flex flex-col gap-1 py-2', className)}>
      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted/70">
        Employer Dashboard
      </p>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === '/employer'
          ? pathname === '/employer'
          : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              active ? 'bg-navy text-white' : 'text-ink hover:bg-navy-faint hover:text-navy',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </aside>
  );
}
