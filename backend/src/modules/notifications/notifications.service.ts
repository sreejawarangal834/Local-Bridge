import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export type NotificationType =
  | 'new_application'
  | 'application_status_changed'
  | 'application_withdrawn'
  | 'new_message'
  | 'new_work_offer'
  | 'work_offer_accepted'
  | 'work_offer_declined'
  | 'work_offer_cancelled'
  | 'work_offer_expired'
  | 'assignment_confirmed'
  | 'assignment_cancelled'
  | 'assignment_completed'
  | 'new_review_received'
  | 'review_response_received'
  | 'review_reported'
  | 'review_moderation_outcome';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(params: {
    userId: string;
    title: string;
    body: string;
    type: NotificationType;
    resourceId?: string;
  }) {
    return this.prisma.notification.create({
      data: {
        userId: params.userId,
        title: params.title,
        body: params.body,
        type: params.type,
        resourceId: params.resourceId ?? null,
      },
    });
  }

  async getForUser(userId: string, unreadOnly = false) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { read: false } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markRead(notificationId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, read: false },
    });
  }
}
