import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import {
  Session,
  AllowAnonymous,
  OptionalAuth,
  AuthGuard,
} from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
export class UsersController {
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile retrieved successfully.' })
  async getProfile(@Session() session: UserSession) {
    return {
      user: session.user,
      session: {
        id: session.session.id,
        expiresAt: session.session.expiresAt,
      },
    };
  }

  @Get('public')
  @AllowAnonymous()
  @ApiOperation({ summary: 'Public route example' })
  @ApiResponse({ status: 200, description: 'Public information retrieved.' })
  async getPublicInfo() {
    return {
      message: 'This is a public endpoint',
      appName: 'Milk Banking System',
    };
  }

  @Get('optional')
  @OptionalAuth()
  @ApiOperation({ summary: 'Optional auth route' })
  @ApiResponse({ status: 200, description: 'Information retrieved (with or without auth).' })
  async getOptionalAuth(@Session() session: UserSession) {
    return {
      authenticated: !!session,
      user: session?.user || null,
    };
  }

  @Get('admin/dashboard')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Admin dashboard' })
  @ApiResponse({ status: 200, description: 'Admin dashboard data.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  async getAdminDashboard(@Session() session: UserSession) {
    return {
      message: 'Admin Dashboard',
      user: session.user,
    };
  }

  @Get('staff/info')
  @Roles(
    UserRole.ADMIN,
    UserRole.MILK_BANK_STAFF,
    UserRole.LACTATION_CONSULTANT,
  )
  @ApiOperation({ summary: 'Staff information' })
  @ApiResponse({ status: 200, description: 'Staff information retrieved.' })
  async getStaffInfo(@Session() session: UserSession) {
    return {
      message: 'Staff Information',
      user: session.user,
    };
  }

  @Get('donor/profile')
  @Roles(UserRole.DONOR_SELF_SERVICE)
  @ApiOperation({ summary: 'Donor profile' })
  @ApiResponse({ status: 200, description: 'Donor profile retrieved.' })
  async getDonorProfile(@Session() session: UserSession) {
    return {
      message: 'Donor Profile',
      user: session.user,
    };
  }
}
