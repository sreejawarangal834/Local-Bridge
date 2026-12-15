import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { NotificationsService } from '../notifications/notifications.service';

const CONVERSATION_INCLUDE = {
  application: {
    select: {
      id: true,
      status: true,
      job: { select: { id: true, title: true, businessProfile: { select: { businessName: true } } } },
      workerProfile: { select: { id: true, profession: true, user: { select: { fullName: true } } } },
    },
  },
  messages: {
    orderBy: { createdAt: 'desc' as const },
    take: 1,
    select: { content: true, senderId: true, createdAt: true, isRead: true },
  },
} as const;

@Injectable()
export class MessagingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  // ─── Resolve userId → role in conversation ─────────────────────────────────
  private async resolveConversationAccess(conversationId: string, userId: string) {
    const conv = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });
    if (!conv) throw new AppError('NOT_FOUND', 'Conversation not found.', 404);
    if (conv.workerId !== userId && conv.employerId !== userId) {
      throw new AppError('FORBIDDEN', 'You do not have access to this conversation.', 403);
    }
    return conv;
  }

  // ─── Ensure a conversation exists for an application ──────────────────────
  async getOrCreateConversation(applicationId: string, requesterId: string) {
    const existing = await this.prisma.conversation.findUnique({
      where: { applicationId },
      include: CONVERSATION_INCLUDE,
    });
    if (existing) {
      // Verify the requester belongs to this conversation.
      if (existing.workerId !== requesterId && existing.employerId !== requesterId) {
        throw new AppError('FORBIDDEN', 'You do not have access to this conversation.', 403);
      }
      return existing;
    }

    // Resolve the application to get workerId and employerId.
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        workerProfile: { select: { userId: true } },
        job: { include: { businessProfile: { select: { userId: true } } } },
      },
    });
    if (!application) throw new AppError('NOT_FOUND', 'Application not found.', 404);

    const workerId = application.workerProfile.userId;
    const employerId = application.job.businessProfile.userId;

    if (requesterId !== workerId && requesterId !== employerId) {
      throw new AppError('FORBIDDEN', 'You are not associated with this application.', 403);
    }

    const created = await this.prisma.conversation.create({
      data: { applicationId, workerId, employerId },
      include: CONVERSATION_INCLUDE,
    });
    return created;
  }

  // ─── List conversations for the current user ───────────────────────────────
  async listConversations(userId: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        OR: [{ workerId: userId }, { employerId: userId }],
      },
      include: CONVERSATION_INCLUDE,
      orderBy: { updatedAt: 'desc' },
    });

    // Attach unread count per conversation.
    const withUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await this.prisma.message.count({
          where: {
            conversationId: conv.id,
            isRead: false,
            NOT: { senderId: userId },
          },
        });
        return { ...conv, unreadCount };
      }),
    );
    return withUnread;
  }

  // ─── Get a single conversation with metadata ──────────────────────────────
  async getConversation(conversationId: string, userId: string) {
    const conv = await this.resolveConversationAccess(conversationId, userId);
    const full = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: CONVERSATION_INCLUDE,
    });
    return full;
  }

  // ─── Paginated message history ─────────────────────────────────────────────
  async getMessages(
    conversationId: string,
    userId: string,
    page = 1,
    limit = 30,
  ) {
    await this.resolveConversationAccess(conversationId, userId);
    const skip = (page - 1) * limit;
    const [total, messages] = await Promise.all([
      this.prisma.message.count({ where: { conversationId } }),
      this.prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
    ]);
    return {
      messages,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  // ─── Send a message (persists first, then caller broadcasts via socket) ────
  async sendMessage(conversationId: string, senderId: string, content: string) {
    const conv = await this.resolveConversationAccess(conversationId, senderId);

    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        content: content.trim(),
        messageType: 'text',
      },
    });

    // Touch updatedAt on the conversation so list ordering stays fresh.
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    // Notify the other party.
    const recipientId = senderId === conv.workerId ? conv.employerId : conv.workerId;
    const senderUser = await this.prisma.user.findUnique({
      where: { id: senderId },
      select: { fullName: true },
    });
    await this.notifications.create({
      userId: recipientId,
      title: 'New message',
      body: `${senderUser?.fullName ?? 'Someone'} sent you a message.`,
      type: 'new_message',
      resourceId: conversationId,
    });

    return message;
  }

  // ─── Mark all messages in a conversation as read ──────────────────────────
  async markRead(conversationId: string, userId: string) {
    await this.resolveConversationAccess(conversationId, userId);
    await this.prisma.message.updateMany({
      where: {
        conversationId,
        isRead: false,
        NOT: { senderId: userId },
      },
      data: { isRead: true },
    });
    return { marked: true };
  }

  // ─── Unread count across all conversations for a user ─────────────────────
  async getUnreadCount(userId: string) {
    const count = await this.prisma.message.count({
      where: {
        isRead: false,
        NOT: { senderId: userId },
        conversation: {
          OR: [{ workerId: userId }, { employerId: userId }],
        },
      },
    });
    return { count };
  }
}
