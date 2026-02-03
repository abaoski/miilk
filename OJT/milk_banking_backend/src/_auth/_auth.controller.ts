import { Controller, Post, Body, Req, UseGuards, Get } from '@nestjs/common';
import { AuthService } from './_auth.service';
import { LoginAuthDto } from './dto/login-_auth.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyDto } from './dto/verify.dto';
import { ResendCodeDto } from './dto/resend-code.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard, Session, UserSession } from '@thallesp/nestjs-better-auth';

@ApiTags('Authorization')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/legacy/register')
  @ApiOperation({ summary: 'Register a new user', deprecated: true })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'Email or username already exists' })
  async register(@Body() registerDto: RegisterDto, @Req() req) {
    return await this.authService.register(registerDto, req);
  }

  @Post('/legacy/verify')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 attempts per minute
  @ApiOperation({ summary: 'Verify user account with code', deprecated: true })
  @ApiResponse({ status: 200, description: 'Account verified successfully' })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired verification code',
  })
  async verify(@Body() verifyDto: VerifyDto, @Req() req) {
    return await this.authService.verifyAccount(
      verifyDto.identifier,
      verifyDto.code,
      req,
    );
  }

  @Post('/legacy/login')
  @ApiOperation({ summary: 'Login user', deprecated: true })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginAuthDto, @Req() req) {
    return await this.authService.login(loginDto, req);
  }

  @Post('/legacy/refresh')
  @ApiOperation({ summary: 'Refresh access token', deprecated: true })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(@Body() refreshDto: RefreshTokenDto, @Req() req) {
    return await this.authService.refresh(refreshDto.refreshToken, req);
  }

  @Post('/legacy/logout')
  @ApiOperation({ summary: 'Logout user and revoke session', deprecated: true })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(@Body() refreshDto: RefreshTokenDto, @Req() req) {
    return await this.authService.logout(refreshDto.refreshToken, req);
  }

  @Post('/legacy/resend-code')
  @Throttle({ default: { limit: 3, ttl: 60000 } }) // 3 attempts per minute
  @ApiOperation({ summary: 'Resend verification code', deprecated: true })
  @ApiResponse({ status: 200, description: 'Verification code resent' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async resendCode(@Body() resendDto: ResendCodeDto, @Req() req) {
    return await this.authService.resendCode(resendDto.identifier, req);
  }

  @Get('/profile')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Returns user profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getProfile(@Session() session: UserSession) {
    return session.user;
  }
}
