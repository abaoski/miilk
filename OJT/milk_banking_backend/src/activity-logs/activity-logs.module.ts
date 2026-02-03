import { Module } from '@nestjs/common';
import { ActivityLogsController } from './activity-logs.controller';
import { AuditModule } from 'src/_library/audit/audit.module';

@Module({
  imports: [AuditModule],
  controllers: [ActivityLogsController],
})
export class ActivityLogsModule {}
