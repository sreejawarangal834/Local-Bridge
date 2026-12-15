import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { WorkerProfilesModule } from './modules/worker-profiles/worker-profiles.module';
import { BusinessProfilesModule } from './modules/business-profiles/business-profiles.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { ApplicationsModule } from './modules/applications/applications.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MessagingModule } from './modules/messaging/messaging.module';
import { WorkOffersModule } from './modules/work-offers/work-offers.module';
import { WorkAssignmentsModule } from './modules/work-assignments/work-assignments.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    HealthModule,
    AuthModule,
    UsersModule,
    WorkerProfilesModule,
    BusinessProfilesModule,
    JobsModule,
    ApplicationsModule,
    NotificationsModule,
    MessagingModule,
    WorkOffersModule,
    WorkAssignmentsModule,
    ReviewsModule,
  ],
})
export class AppModule {}
