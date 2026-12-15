import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { SessionService } from '../auth/session/session.service';

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000', credentials: true },
  namespace: 'messaging',
})
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(MessagingGateway.name);

  constructor(
    private readonly messaging: MessagingService,
    private readonly sessions: SessionService,
  ) {}

  // ─── Authenticate the socket on connection ─────────────────────────────────
  async handleConnection(client: Socket) {
    try {
      // Cookie-based auth: read the lb_session cookie from the handshake headers.
      const rawCookies: string = client.handshake.headers.cookie ?? '';
      const sessionToken = this.extractCookie(rawCookies, 'lb_session');
      const userId = sessionToken ? await this.sessions.resolve(sessionToken) : null;

      if (!userId) {
        this.logger.warn(`Socket ${client.id} rejected — no valid session`);
        client.disconnect(true);
        return;
      }

      // Attach userId to the socket for use in handlers.
      (client.data as { userId: string }).userId = userId;
      this.logger.log(`Socket connected: ${client.id} userId=${userId}`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  // ─── Join a conversation room ─────────────────────────────────────────────
  @SubscribeMessage('join_conversation')
  async handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string },
  ) {
    const userId = (client.data as { userId?: string }).userId;
    if (!userId) return;

    try {
      // Verify the user belongs to this conversation before allowing the join.
      await this.messaging.getConversation(payload.conversationId, userId);
      await client.join(`conv:${payload.conversationId}`);
      client.emit('joined', { conversationId: payload.conversationId });
    } catch {
      client.emit('error', { message: 'Cannot join this conversation.' });
    }
  }

  // ─── Leave a conversation room ─────────────────────────────────────────────
  @SubscribeMessage('leave_conversation')
  async handleLeave(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string },
  ) {
    await client.leave(`conv:${payload.conversationId}`);
  }

  // ─── Send a message via socket ────────────────────────────────────────────
  @SubscribeMessage('send_message')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string; content: string },
  ) {
    const userId = (client.data as { userId?: string }).userId;
    if (!userId) return;

    if (!payload.content?.trim()) {
      client.emit('error', { message: 'Message content cannot be empty.' });
      return;
    }
    if (payload.content.length > 2000) {
      client.emit('error', { message: 'Message too long (max 2000 characters).' });
      return;
    }

    try {
      // Persist first, then broadcast.
      const message = await this.messaging.sendMessage(
        payload.conversationId,
        userId,
        payload.content,
      );

      // Broadcast to everyone in the room (including the sender) so the UI
      // can update without a separate REST call.
      this.server
        .to(`conv:${payload.conversationId}`)
        .emit('new_message', message);
    } catch (error) {
      client.emit('error', {
        message: error instanceof Error ? error.message : 'Failed to send message.',
      });
    }
  }

  // ─── Mark messages read via socket ───────────────────────────────────────
  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string },
  ) {
    const userId = (client.data as { userId?: string }).userId;
    if (!userId) return;

    try {
      await this.messaging.markRead(payload.conversationId, userId);
      // Notify all room members so the other party's read receipt updates.
      this.server
        .to(`conv:${payload.conversationId}`)
        .emit('messages_read', { conversationId: payload.conversationId, readBy: userId });
    } catch {
      // Silently ignore read-receipt failures.
    }
  }

  // ─── Utility: broadcast a new message from outside the gateway ────────────
  broadcastMessage(conversationId: string, message: unknown) {
    this.server.to(`conv:${conversationId}`).emit('new_message', message);
  }

  // ─── Helper: parse a specific cookie from the Cookie header ──────────────
  private extractCookie(cookieHeader: string, name: string): string | null {
    const match = cookieHeader
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
  }
}
