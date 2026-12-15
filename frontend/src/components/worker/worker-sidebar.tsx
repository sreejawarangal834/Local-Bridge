'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserRound,
  PencilLine,
  Sparkles,
  Briefcase,
  Image,
  Settings,
  Star,
  MapPin,
  FileText,
  MessageCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/worker', label: 'Overview', icon: LayoutDashboard },
  { href: '/worker/messages', label: 'Messages', icon: MessageCircle },
  { href: '/worker/offers', label: 'Work Offers', icon: Star },
  { href: '/worker/assignments', label: 'My Work', icon: Briefcase },
  { href: '/worker/applications', label: 'Applications', icon: FileText },
  { href: '/worker/profile', label: 'My Profile', icon: UserRound },
  { href: '/worker/edit', label: 'Edit Profile', icon: PencilLine },
  { href: '/worker/skills', label: 'My Skills', icon: Sparkles },
  { href: '/worker/experience', label: 'Experience', icon: Briefcase },
  { href: '/worker/portfolio', label: 'Portfolio', icon: Image },
  { href: '/worker/preferences', label: 'Preferences', icon: MapPin },
  { href: '/worker/settings', label: 'Settings', icon: Settings },
];

export function WorkerSidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside className={cn('flex flex-col gap-1 py-2', className)}>
      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted/70">
        Worker Dashboard
      </p>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === '/worker' ? pathname === '/worker' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-navy text-white'
                : 'text-ink hover:bg-navy-faint hover:text-navy',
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
