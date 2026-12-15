import { Controller, Get, Param, Patch, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { NotificationsService } from './notifications.service';

function uid(req: Request) {
  return (req as Request & { userId?: string }).userId as string;
}

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('api/notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get notifications for the current user' })
  async list(@Req() req: Request, @Query('unread') unread?: string) {
    const data = await this.notifications.getForUser(uid(req), unread === 'true');
    return { success: true, data };
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  async unreadCount(@Req() req: Request) {
    const count = await this.notifications.getUnreadCount(uid(req));
    return { success: true, data: { count } };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markRead(@Req() req: Request, @Param('id') id: string) {
    await this.notifications.markRead(id, uid(req));
    return { success: true, data: { marked: true } };
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  async markAllRead(@Req() req: Request) {
    await this.notifications.markAllRead(uid(req));
    return { success: true, data: { marked: true } };
  }
}
