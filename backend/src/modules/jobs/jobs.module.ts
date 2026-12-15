import { Module } from '@nestjs/common';
import { EmployerJobsController, PublicJobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

@Module({
  controllers: [EmployerJobsController, PublicJobsController],
  providers: [JobsService],
  exports: [JobsService],
})
export class JobsModule {}
