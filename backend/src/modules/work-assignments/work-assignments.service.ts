import { Injectable } from '@nestjs/common';
import { WorkAssignmentStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { NotificationsService } from '../notifications/notifications.service';

const ASSIGNMENT_INCLUDE = {
  workOffer: { select: { title: true, proposedWage: true, wageType: true } },
  job: { select: { id: true, title: true, businessProfile: { select: { businessName: true } } } },
  application: { select: { id: true, status: true } },
} as const;

@Injectable()
export class WorkAssignmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  private async resolveWorkerAssignment(id: string, userId: string) {
    const assignment = await this.prisma.workAssignment.findUnique({ where: { id }, include: ASSIGNMENT_INCLUDE });
    if (!assignment) throw new AppError('NOT_FOUND', 'Assignment not found.', 404);
    if (assignment.workerId !== userId) throw new AppError('FORBIDDEN', 'This assignment does not belong to you.', 403);
    return assignment;
  }

  private async resolveEmployerAssignment(id: string, userId: string) {
    const assignment = await this.prisma.workAssignment.findUnique({ where: { id }, include: ASSIGNMENT_INCLUDE });
    if (!assignment) throw new AppError('NOT_FOUND', 'Assignment not found.', 404);
    if (assignment.employerId !== userId) throw new AppError('FORBIDDEN', 'You do not own this assignment.', 403);
    return assignment;
  }

  // ── Worker ─────────────────────────────────────────────────────────────────

  async listForWorker(userId: string) {
    return this.prisma.workAssignment.findMany({
      where: { workerId: userId },
      include: ASSIGNMENT_INCLUDE,
      orderBy: { startDate: 'asc' },
    });
  }

  async getOneForWorker(id: string, userId: string) {
    return this.resolveWorkerAssignment(id, userId);
  }

  async workerStart(id: string, userId: string) {
    const assignment = await this.resolveWorkerAssignment(id, userId);
    if (assignment.status !== 'confirmed') {
      throw new AppError('INVALID_STATE', 'Only confirmed assignments can be started.', 422);
    }
    return this.prisma.workAssignment.update({
      where: { id },
      data: { status: 'in_progress' },
      include: ASSIGNMENT_INCLUDE,
    });
  }

  async workerComplete(id: string, userId: string) {
    const assignment = await this.resolveWorkerAssignment(id, userId);
    if (assignment.status !== 'in_progress') {
      throw new AppError('INVALID_STATE', 'Only in-progress assignments can be marked complete.', 422);
    }
    const updated = await this.prisma.workAssignment.update({
      where: { id },
      data: { status: 'completed' },
      include: ASSIGNMENT_INCLUDE,
    });
    await this.notifications.create({
      userId: assignment.employerId,
      title: 'Work completed',
      body: `The work for "${assignment.job.title}" has been marked complete by the worker.`,
      type: 'assignment_completed',
      resourceId: id,
    });
    return updated;
  }

  // ── Employer ───────────────────────────────────────────────────────────────

  async listForEmployer(userId: string) {
    return this.prisma.workAssignment.findMany({
      where: { employerId: userId },
      include: ASSIGNMENT_INCLUDE,
      orderBy: { startDate: 'asc' },
    });
  }

  async getOneForEmployer(id: string, userId: string) {
    return this.resolveEmployerAssignment(id, userId);
  }

  async employerComplete(id: string, userId: string, notes?: string) {
    const assignment = await this.resolveEmployerAssignment(id, userId);
    if (!['in_progress', 'confirmed'].includes(assignment.status)) {
      throw new AppError('INVALID_STATE', 'Cannot complete an assignment in its current state.', 422);
    }
    return this.prisma.workAssignment.update({
      where: { id },
      data: { status: 'completed', completionNotes: notes?.trim() || null },
      include: ASSIGNMENT_INCLUDE,
    });
  }

  async employerCancel(id: string, userId: string, notes?: string) {
    const assignment = await this.resolveEmployerAssignment(id, userId);
    if (assignment.status === 'completed') {
      throw new AppError('INVALID_STATE', 'Completed assignments cannot be cancelled.', 422);
    }
    if (assignment.status === 'cancelled') {
      throw new AppError('INVALID_STATE', 'Already cancelled.', 422);
    }
    const updated = await this.prisma.workAssignment.update({
      where: { id },
      data: { status: 'cancelled', completionNotes: notes?.trim() || null },
      include: ASSIGNMENT_INCLUDE,
    });
    await this.notifications.create({
      userId: assignment.workerId,
      title: 'Assignment cancelled',
      body: `The work assignment for "${assignment.job.title}" has been cancelled.`,
      type: 'assignment_cancelled',
      resourceId: id,
    });
    return updated;
  }
}
