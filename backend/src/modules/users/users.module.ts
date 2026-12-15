import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { WorkerProfilesModule } from '../worker-profiles/worker-profiles.module';
import { BusinessProfilesModule } from '../business-profiles/business-profiles.module';

@Module({
  imports: [WorkerProfilesModule, BusinessProfilesModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
