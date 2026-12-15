import { Module } from '@nestjs/common';
import { WorkerAssignmentsController, EmployerAssignmentsController } from './work-assignments.controller';
import { WorkAssignmentsService } from './work-assignments.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  controllers: [WorkerAssignmentsController, EmployerAssignmentsController],
  providers: [WorkAssignmentsService],
  exports: [WorkAssignmentsService],
})
export class WorkAssignmentsModule {}
