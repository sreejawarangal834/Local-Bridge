'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useConversation, useMessages, useSendMessage, useMarkConversationRead } from '@/lib/messaging-api';
import { useSession } from '@/lib/auth';
import { timeAgo, cn } from '@/lib/utils';
import type { ConversationMessage } from '@/lib/types';

export default function WorkerChatPage({ params }: { params: { conversationId: string } }) {
  const { conversationId } = params;
  const { data: session } = useSession();
  const { data: conv } = useConversation(conversationId);
  const { data: msgData, refetch } = useMessages(conversationId, 1);
  const sendMessage = useSendMessage();
  const markRead = useMarkConversationRead();
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Mark read on open
  useEffect(() => {
    if (conversationId) markRead.mutate(conversationId);
  }, [conversationId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgData?.messages.length]);

  const handleSend = async () => {
    const content = draft.trim();
    if (!content || sendMessage.isPending) return;
    setDraft('');
    await sendMessage.mutateAsync({ conversationId, content });
    void refetch();
  };

  const messages: ConversationMessage[] = msgData?.messages ?? [];
  const myId = session?.id;

  const otherName = myId === conv?.workerId
    ? (conv?.application.job.businessProfile.businessName ?? 'Employer')
    : (conv?.application.workerProfile.user.fullName ?? 'Worker');

  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line bg-white px-5 py-3">
        <Link href="/worker/messages">
          <button className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </button>
        </Link>
        <div>
          <p className="text-sm font-semibold text-navy">{otherName}</p>
          {conv && <p className="text-xs text-ink-muted">{conv.application.job.title}</p>}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          const isMe = msg.senderId === myId;
          return (
            <div key={msg.id} className={cn('flex', isMe ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm',
                  isMe
                    ? 'rounded-br-none bg-navy text-white'
                    : 'rounded-bl-none bg-white border border-line text-navy',
                )}
              >
                <p className="leading-relaxed">{msg.content}</p>
                <p className={cn('mt-1 text-[10px]', isMe ? 'text-white/60' : 'text-ink-muted')}>
                  {timeAgo(msg.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-line bg-white p-3">
        <form
          className="flex gap-2"
          onSubmit={(e) => { e.preventDefault(); void handleSend(); }}
        >
          <Input
            placeholder="Type a message..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1"
            maxLength={2000}
            aria-label="Message input"
          />
          <Button type="submit" size="sm" disabled={!draft.trim()} loading={sendMessage.isPending}>
            <Send className="h-4 w-4" aria-hidden />
          </Button>
        </form>
      </div>
    </div>
  );
}
