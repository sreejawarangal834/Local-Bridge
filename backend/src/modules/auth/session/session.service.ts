import { Injectable } from '@nestjs/common';
import { randomBytes, createHash } from 'crypto';
import { PrismaService } from '../../../prisma/prisma.service';
import { env } from '../../../env';

const SESSION_COOKIE = 'lb_session';

@Injectable()
export class SessionService {
  readonly cookieName = SESSION_COOKIE;

  constructor(private readonly prisma: PrismaService) {}

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async create(userId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + env.sessionTtlDays * 24 * 60 * 60 * 1000);
    await this.prisma.session.create({
      data: { userId, tokenHash: this.hash(token), expiresAt },
    });
    return token;
  }

  async resolve(token: string | undefined): Promise<string | null> {
    if (!token) return null;
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: this.hash(token) },
    });
    if (!session) return null;
    if (session.expiresAt.getTime() < Date.now()) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
      return null;
    }
    return session.userId;
    void session;
  }

  async revoke(token: string) {
    await this.prisma.session
      .deleteMany({ where: { tokenHash: this.hash(token) } })
      .catch(() => undefined);
  }

  async revokeAllForUser(userId: string) {
    await this.prisma.session.deleteMany({ where: { userId } }).catch(() => undefined);
  }
}
