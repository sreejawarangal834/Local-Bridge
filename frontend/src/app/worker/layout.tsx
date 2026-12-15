'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { WorkerSidebar } from '@/components/worker/worker-sidebar';
import { useSession } from '@/lib/auth';
import { cn } from '@/lib/utils';

export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isLoading } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !session) router.replace('/login');
  }, [isLoading, session, router]);

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <div className="container-page py-16">
          <div className="h-8 w-48 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        </div>
      </>
    );
  }

  if (!session) return null;

  return (
    <>
      <SiteHeader />
      <div className="container-page py-6 sm:py-10">
        {/* Mobile sidebar toggle */}
        <button
          type="button"
          className="mb-4 inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-navy lg:hidden"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          {sidebarOpen ? 'Close menu' : 'Navigation'}
        </button>

        <div className="flex gap-6 lg:gap-8">
          {/* Sidebar */}
          <div
            className={cn(
              'shrink-0 lg:block lg:w-56',
              sidebarOpen ? 'block w-full' : 'hidden',
            )}
          >
            <div className="sticky top-20 rounded-2xl border border-line bg-white p-3 shadow-card">
              <WorkerSidebar />
            </div>
          </div>

          {/* Main content */}
          <main className={cn('flex-1 min-w-0', sidebarOpen && 'hidden lg:block')}>
            {children}
          </main>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
