import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Session, AuthGuard } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { AdminService } from './admin.service';
import { CreateStaffDto } from './dto/create-staff.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('staff')
  @ApiOperation({ summary: 'Create a new staff account' })
  @ApiResponse({ status: 201, description: 'The staff account has been successfully created.' })
  async createStaff(
    @Body() createStaffDto: CreateStaffDto,
    @Session() session: UserSession,
  ) {
    return this.adminService.createStaffAccount(
      createStaffDto,
      session.user.id,
    );
  }

  @Get('staff')
  @ApiOperation({ summary: 'Get all staff members' })
  @ApiResponse({ status: 200, description: 'List of all staff members.' })
  @Roles(
    UserRole.ADMIN,
    UserRole.MILK_BANK_STAFF,
    UserRole.LACTATION_CONSULTANT,
    UserRole.LAB_TECHNICIAN,
    UserRole.AUDITOR
  )
  async getAllStaff(@Session() session: UserSession) {
    return this.adminService.getAllStaff(session.user.id);
  }

  @Patch('staff/:userId/deactivate')
  @ApiOperation({ summary: 'Deactivate a staff member' })
  @ApiResponse({ status: 200, description: 'The staff member has been deactivated.' })
  async deactivateStaff(@Param('userId') userId: string) {
    return this.adminService.deactivateStaff(userId);
  }

  @Patch('staff/:userId/reactivate')
  @ApiOperation({ summary: 'Reactivate a staff member' })
  @ApiResponse({ status: 200, description: 'The staff member has been reactivated.' })
  async reactivateStaff(@Param('userId') userId: string) {
    return this.adminService.reactivateStaff(userId);
  }

  @Post('staff/:userId/reset-password')
  @ApiOperation({ summary: 'Reset staff password' })
  @ApiResponse({ status: 200, description: 'A new temporary password has been generated and sent via email.' })
  async resetPassword(@Param('userId') userId: string) {
    return this.adminService.resetStaffPassword(userId);
  }

  @Get('dashboard-stats')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics.' })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('next-staff-code')
  @ApiOperation({ summary: 'Get next available staff code' })
  @ApiResponse({ status: 200, description: 'Next staff code.' })
  async getNextStaffCode() {
    const code = await this.adminService.generateNextStaffCode();
    return { code };
  }
}
