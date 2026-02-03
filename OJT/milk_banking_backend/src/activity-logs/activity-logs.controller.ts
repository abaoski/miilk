import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuditService } from 'src/_library/audit/audit.service';

@ApiTags('Activity Logs')
@Controller({ path: 'activity-logs', version: '1' })
export class ActivityLogsController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  findAll(@Query('limit') limit: number) {
    return this.auditService.findAll(limit || 100);
  }
}
