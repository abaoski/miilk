import {
  Controller,
  Post,
  Body,
  BadRequestException,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength, Matches } from 'class-validator';
import { Session, AllowAnonymous, AuthGuard } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { createPool, Pool } from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { PasswordGenerator } from '../common/utils/password-generator.util';
import { EmailService } from '../email/email.service';

class ForceChangePasswordDto {
  @ApiProperty({ example: 'user@example.com', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'OldPassword123!', required: false })
  @IsString()
  @IsOptional()
  currentPassword?: string;

  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  @MinLength(12)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=\[\]{}|\\:;"'<>,.\/])/, {
    message: 'Password must contain uppercase, lowercase, number, and special character',
  })
  newPassword: string;

  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  confirmPassword: string;
}

class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com' })
  email: string;
}

@ApiTags('Auth')
@Controller('auth')
export class PasswordController {
  private pool: Pool;

  constructor(private emailService: EmailService) {
    this.pool = createPool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
    });
  }

  @Post('forgot-password')
  @AllowAnonymous()
  @ApiOperation({ summary: 'Request password reset via email' })
  @ApiResponse({ status: 200, description: 'If the email exists, a new temporary password has been sent.' })
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<any> {
    const { email } = dto;

    try {
      const [users]: any = await this.pool.query(
        'SELECT id, email, firstName, lastName FROM user WHERE email = ?',
        [email],
      );

      if (users.length === 0) {
        // Return 200 to prevent email enumeration
        return {
          message: 'If the email exists, a password reset instruction has been sent.',
        };
      }

      const user = users[0];

      // Generate temporary password
      const temporaryPassword = PasswordGenerator.generateMemorable();
      const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

      // Update password
      await this.pool.query(
        'UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?',
        [hashedPassword, user.id, 'credential'],
      );

      // Set mustChangePassword
      await this.pool.query(
        'UPDATE user SET mustChangePassword = ?, lastPasswordChangeRequired = NOW(), updatedAt = NOW() WHERE id = ?',
        [true, user.id],
      );

      // Invalidate all sessions
      await this.pool.query('DELETE FROM session WHERE userId = ?', [user.id]);

      // Send email
      await this.emailService.sendPasswordResetEmail({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        temporaryPassword,
      });

      return {
        message: 'If the email exists, a password reset instruction has been sent.',
        temporaryPassword, // Always return for testing/demo purposes
      };
    } catch (error) {
      console.error('Error in forgot password:', error);
      throw new BadRequestException('Failed to process password reset request');
    }
  }

  @Post('force-change-password')
  // @AllowAnonymous()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Force password change' })
  @ApiResponse({ status: 200, description: 'Password changed successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid password or mismatch.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  async forceChangePassword(
    @Session() session: UserSession,
    @Body() dto: ForceChangePasswordDto,
  ): Promise<any> {
    const { newPassword, confirmPassword } = dto;
    const userId = session.user.id;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    if (newPassword.length < 12) {
      throw new BadRequestException('Password must be at least 12 characters long');
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=\[\]{}|\\:;"'<>,.\/])/;
    if (!passwordRegex.test(newPassword)) {
      throw new BadRequestException(
        'Password must contain uppercase, lowercase, number, and special character',
      );
    }

    try {
      // Fetch user to check if they exist (should exist since authenticated)
      // and update password directly without checking old password
      
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      await this.pool.query(
        'UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?',
        [hashedPassword, userId, 'credential'],
      );

      await this.pool.query(
        'UPDATE user SET mustChangePassword = false WHERE id = ?',
        [userId],
      );

      return {
        message: 'Password changed successfully. Please login with your new password.',
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Failed to change password');
    }
  }

  @Post('change-password-authenticated')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Regular password change' })
  @ApiResponse({ status: 200, description: 'Password changed successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid password or mismatch.' })
  @ApiResponse({ status: 401, description: 'Invalid current password.' })
  async changePasswordAuthenticated(
    @Session() session: UserSession,
    @Body('currentPassword') currentPassword: string,
    @Body('newPassword') newPassword: string,
    @Body('confirmPassword') confirmPassword: string,
  ): Promise<any> {
    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    if (newPassword.length < 12) {
      throw new BadRequestException('Password must be at least 12 characters long');
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=\[\]{}|\\:;"'<>,.\/])/;
    if (!passwordRegex.test(newPassword)) {
      throw new BadRequestException(
        'Password must contain uppercase, lowercase, number, and special character',
      );
    }

    const userId = session.user.id;

    const [accounts]: any = await this.pool.query(
      'SELECT password FROM account WHERE userId = ? AND providerId = ?',
      [userId, 'credential'],
    );

    if (accounts.length === 0) {
      throw new BadRequestException('Account not found');
    }

    const isValid = await bcrypt.compare(currentPassword, accounts[0].password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid current password');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await this.pool.query(
      'UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?',
      [hashedPassword, userId, 'credential'],
    );

    await this.pool.query(
      'UPDATE user SET passwordChangedAt = NOW(), updatedAt = NOW() WHERE id = ?',
      [userId],
    );

    // Invalidate all other sessions for security
    await this.pool.query(
      'DELETE FROM session WHERE userId = ? AND id != ?',
      [userId, session.session.id],
    );

    return {
      message: 'Password changed successfully',
    };
  }
}
