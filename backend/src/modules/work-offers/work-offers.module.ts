import { Module } from '@nestjs/common';
import { EmployerWorkOffersController, WorkerWorkOffersController } from './work-offers.controller';
import { WorkOffersService } from './work-offers.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  controllers: [EmployerWorkOffersController, WorkerWorkOffersController],
  providers: [WorkOffersService],
  exports: [WorkOffersService],
})
export class WorkOffersModule {}
