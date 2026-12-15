'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, LogOut, LayoutDashboard, Bell } from 'lucide-react';
import { useSession, useLogout } from '@/lib/auth';
import { useUnreadNotificationCount } from '@/lib/applications-api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { href: '/#home', label: 'Home' },
  { href: '/jobs', label: 'Find Jobs' },
  { href: '/businesses', label: 'Explore Businesses' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#about', label: 'About Us' },
];

export function SiteHeader() {
  const { data: session, isLoading } = useSession();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Local Bridge home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
            <BridgeIcon className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-semibold tracking-tight text-navy">Local Bridge</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-wider text-emerald-brand-dark sm:block">
              Connecting Skills. Creating Opportunities.
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-ink-muted transition-colors hover:text-navy"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isLoading ? (
            <div className="h-10 w-40 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
          ) : session ? (
            <>
              <NotificationBell />
              <Button variant="secondary" size="sm" onClick={() => logout.mutate()} loading={logout.isPending}>
                <LogOut className="h-4 w-4" aria-hidden />
                Log out
              </Button>
              {session.hasBusinessProfile ? (
              <>
                <Link href="/employer">
                  <Button size="sm" variant="primary">
                    <LayoutDashboard className="h-4 w-4" aria-hidden />
                    Employer Dashboard
                  </Button>
                </Link>
              </>) : null}
              {session.hasWorkerProfile ? (
              <>
                <Link href="/worker">
                  <Button size="sm" variant="secondary">
                    <LayoutDashboard className="h-4 w-4" aria-hidden />
                    Worker Dashboard
                  </Button>
                </Link>
              </>) : null}
              {!session.hasWorkerProfile && !session.hasBusinessProfile ? (
                <Link href="/dashboard">
                  <Button size="sm" variant="primary">
                    <LayoutDashboard className="h-4 w-4" aria-hidden />
                    Dashboard
                  </Button>
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line text-navy lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          'overflow-hidden border-t border-line bg-white transition-[max-height] duration-200 lg:hidden',
          menuOpen ? 'max-h-[520px]' : 'max-h-0',
        )}
      >
        <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-navy-faint"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-col gap-2 border-t border-line pt-4">
            {session ? (
              <>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full" variant="primary">
                    Go to Dashboard
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setMenuOpen(false);
                    logout.mutate();
                  }}
                  loading={logout.isPending}
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full" variant="secondary">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

function NotificationBell() {
  const { data } = useUnreadNotificationCount();
  const count = data?.count ?? 0;
  return (
    <Link href="/notifications" className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-navy hover:bg-navy-faint" aria-label={`Notifications${count > 0 ? ` (${count} unread)` : ''}`}>
      <Bell className="h-4 w-4" aria-hidden />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-brand text-[9px] font-bold text-white">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  );
}

function BridgeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M4 20v-7a8 8 0 0 1 16 0v7" strokeLinecap="round" />
      <path d="M2 13h4M18 13h4M7 13V9a5 5 0 0 1 10 0v4" strokeLinecap="round" />
      <path d="M12 6v14" strokeLinecap="round" />
    </svg>
  );
}
