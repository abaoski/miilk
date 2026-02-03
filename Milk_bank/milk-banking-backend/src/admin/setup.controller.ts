import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@thallesp/nestjs-better-auth';
import { AdminService } from './admin.service';

@ApiTags('Setup')
@ApiBearerAuth()
@Controller()
@UseGuards(AuthGuard)
export class SetupController {
  
  constructor(private adminService: AdminService) {}

  @Get('setup-user-forms')
  @ApiOperation({ summary: 'Get user forms setup' })
  @ApiResponse({ status: 200, description: 'List of user forms.' })
  async getUserForms() {
    return this.adminService.getUserForms();
  }

  @Get('setup-user-roles')
  @ApiOperation({ summary: 'Get user roles setup' })
  @ApiResponse({ status: 200, description: 'List of user roles.' })
  async getUserRoles() {
    return this.adminService.getUserRoles();
  }
}
