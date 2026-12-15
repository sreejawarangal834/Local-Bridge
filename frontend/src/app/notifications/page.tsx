'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '@/lib/applications-api';
import { useSession } from '@/lib/auth';
import { timeAgo, cn } from '@/lib/utils';
import type { AppNotification } from '@/lib/types';

function notificationLink(notification: AppNotification): string | null {
  if (!notification.resourceId) return null;
  if (notification.type === 'new_application' || notification.type === 'application_withdrawn') {
    return `/employer/applications/${notification.resourceId}`;
  }
  if (notification.type === 'application_status_changed') {
    return `/worker/applications/${notification.resourceId}`;
  }
  return null;
}

export default function NotificationsPage() {
  const router = useRouter();
  const { data: session, isLoading: sessionLoading } = useSession();
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  useEffect(() => {
    if (!sessionLoading && !session) router.replace('/login');
  }, [sessionLoading, session, router]);

  if (sessionLoading || !session) {
    return (
      <>
        <SiteHeader />
        <div className="container-page py-16">
          <div className="h-8 w-48 animate-pulse rounded-xl bg-navy-faint" aria-hidden />
        </div>
      </>
    );
  }

  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-2xl py-10 sm:py-14">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-navy">Notifications</h1>
            {unreadCount > 0 && (
              <p className="mt-1 text-sm text-ink-muted">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => markAll.mutate()}
              loading={markAll.isPending}
            >
              <CheckCheck className="h-4 w-4" aria-hidden />
              Mark all read
            </Button>
          )}
        </div>

        <div className="mt-6 space-y-2">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
            ))
          ) : !notifications || notifications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
              <Bell className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
              <p className="mt-3 text-sm font-semibold text-navy">No notifications yet</p>
              <p className="mt-1 text-sm text-ink-muted">
                You will be notified when applications are updated or received.
              </p>
            </div>
          ) : (
            notifications.map((notification) => {
              const link = notificationLink(notification);
              return (
                <div
                  key={notification.id}
                  className={cn(
                    'flex items-start gap-4 rounded-2xl border p-4 transition-colors',
                    notification.read
                      ? 'border-line bg-white'
                      : 'border-emerald-brand/20 bg-emerald-brand-faint',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                      notification.read ? 'bg-navy-faint text-navy' : 'bg-emerald-brand text-white',
                    )}
                  >
                    <Bell className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm font-medium', notification.read ? 'text-ink-muted' : 'text-navy')}>
                      {notification.title}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">{notification.body}</p>
                    <p className="mt-1 text-xs text-ink-muted">{timeAgo(notification.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {link && (
                      <Link href={link}>
                        <button
                          type="button"
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy"
                          aria-label="View"
                          onClick={() => {
                            if (!notification.read) markRead.mutate(notification.id);
                          }}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      </Link>
                    )}
                    {!notification.read && (
                      <button
                        type="button"
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy"
                        aria-label="Mark as read"
                        onClick={() => markRead.mutate(notification.id)}
                      >
                        <CheckCheck className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
