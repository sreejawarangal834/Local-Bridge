import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { MessagingService } from './messaging.service';
import { SendMessageDto } from './dto/send-message.dto';

function uid(req: Request): string {
  return (req as Request & { userId?: string }).userId as string;
}

@ApiTags('messaging')
@ApiBearerAuth()
@Controller('api/conversations')
export class MessagingController {
  constructor(private readonly messaging: MessagingService) {}

  @Get()
  @ApiOperation({ summary: 'List all conversations for the current user' })
  async list(@Req() req: Request) {
    const data = await this.messaging.listConversations(uid(req));
    return { success: true, data };
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Total unread message count across all conversations' })
  async unreadCount(@Req() req: Request) {
    const data = await this.messaging.getUnreadCount(uid(req));
    return { success: true, data };
  }

  @Post('application/:applicationId')
  @ApiOperation({ summary: 'Get or create a conversation for an application' })
  async getOrCreate(@Req() req: Request, @Param('applicationId') applicationId: string) {
    const data = await this.messaging.getOrCreateConversation(applicationId, uid(req));
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get conversation metadata' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    const data = await this.messaging.getConversation(id, uid(req));
    return { success: true, data };
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get paginated message history for a conversation' })
  async messages(
    @Req() req: Request,
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.messaging.getMessages(
      id,
      uid(req),
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 30,
    );
    return { success: true, data };
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Send a message in a conversation (REST fallback)' })
  async send(@Req() req: Request, @Param('id') id: string, @Body() body: SendMessageDto) {
    const data = await this.messaging.sendMessage(id, uid(req), body.content);
    return { success: true, data };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark all messages in a conversation as read' })
  async markRead(@Req() req: Request, @Param('id') id: string) {
    const data = await this.messaging.markRead(id, uid(req));
    return { success: true, data };
  }
}
