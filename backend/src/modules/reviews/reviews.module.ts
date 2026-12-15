import { Module } from '@nestjs/common';
import {
  WorkerReviewsController,
  EmployerReviewsController,
  ReviewsController,
  AdminReviewsController,
} from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  controllers: [
    WorkerReviewsController,
    EmployerReviewsController,
    ReviewsController,
    AdminReviewsController,
  ],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
