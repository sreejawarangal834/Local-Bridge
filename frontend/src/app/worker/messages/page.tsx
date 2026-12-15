'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useConversations } from '@/lib/messaging-api';
import { timeAgo } from '@/lib/utils';
import type { Conversation } from '@/lib/types';

export default function WorkerMessagesPage() {
  const { data: conversations, isLoading } = useConversations();
  const [search, setSearch] = useState('');

  const filtered = (conversations ?? []).filter((conv) => {
    const name = conv.application.job.businessProfile.businessName ?? '';
    const title = conv.application.job.title;
    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      title.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Messages</h1>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <Input
            placeholder="Search conversations"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy">No conversations yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            When an employer contacts you about a job, the conversation will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((conv) => (
            <ConversationRow key={conv.id} conversation={conv} />
          ))}
        </div>
      )}
    </div>
  );
}

function ConversationRow({ conversation }: { conversation: Conversation }) {
  const lastMsg = conversation.messages?.[0];
  const unread = conversation.unreadCount ?? 0;

  return (
    <Link href={`/worker/messages/${conversation.id}`}>
      <Card className={unread > 0 ? 'border-emerald-brand/30 bg-emerald-brand-faint' : ''}>
        <CardContent className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white font-semibold">
            {(conversation.application.job.businessProfile.businessName ?? 'E')[0]}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-navy">
                {conversation.application.job.businessProfile.businessName ?? 'Employer'}
              </p>
              {lastMsg && <p className="shrink-0 text-xs text-ink-muted">{timeAgo(lastMsg.createdAt)}</p>}
            </div>
            <p className="mt-0.5 truncate text-xs text-ink-muted">{conversation.application.job.title}</p>
            {lastMsg && (
              <p className="mt-0.5 truncate text-xs text-ink-muted">{lastMsg.content}</p>
            )}
          </div>
          {unread > 0 && (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-brand text-[10px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
