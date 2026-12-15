import { Module } from '@nestjs/common';
import { WorkerProfilesController } from './worker-profiles.controller';
import { WorkerSubresourcesController } from './worker-subresources.controller';
import { WorkerProfilesService } from './worker-profiles.service';
import { WorkerSubresourcesService } from './worker-subresources.service';
import { UploadsController } from './uploads/uploads.controller';

@Module({
  controllers: [WorkerProfilesController, WorkerSubresourcesController, UploadsController],
  providers: [WorkerProfilesService, WorkerSubresourcesService],
  exports: [WorkerProfilesService],
})
export class WorkerProfilesModule {}
