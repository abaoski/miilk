import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SetupUser } from 'src/setup-user/entities/setup-user.entity';
import { VerificationService } from './verification.service';
import { AuditService } from 'src/_library/audit/audit.service';
import { ConfigService } from '@nestjs/config';
import { SetupUserService } from 'src/setup-user/setup-user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginAuthDto } from './dto/login-_auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(SetupUser)
    private userRepo: Repository<SetupUser>,
    private verificationService: VerificationService,
    private auditService: AuditService,
    private configService: ConfigService,
    private setupUserService: SetupUserService,
  ) {}

  /**
   * Register a new user with email/phone verification
   * @deprecated Use Better Auth endpoint /api/auth/sign-up/email
   */
  async register(registerDto: RegisterDto, req?: any) {
    throw new BadRequestException(
      'Please use the new Better Auth endpoint: POST /api/auth/sign-up/email',
    );
  }

  /**
   * Verify user account with code
   * @deprecated Use Better Auth verification
   */
  async verifyAccount(identifier: string, code: string, req?: any) {
    throw new BadRequestException(
      'Please use the new Better Auth endpoint for verification',
    );
  }

  /**
   * Login user
   * @deprecated Use Better Auth endpoint /api/auth/sign-in/email
   */
  async login(loginDto: LoginAuthDto, req?: any) {
    throw new BadRequestException(
      'Please use the new Better Auth endpoint: POST /api/auth/sign-in/email',
    );
  }

  async refresh(refreshToken: string, req?: any) {
    throw new BadRequestException(
      'Please use the new Better Auth endpoint for session refresh',
    );
  }

  async logout(refreshToken: string, req?: any) {
    throw new BadRequestException(
      'Please use the new Better Auth endpoint: POST /api/auth/sign-out',
    );
  }

  async resendCode(identifier: string, req?: any) {
    throw new BadRequestException(
      'Please use the new Better Auth endpoint for resending verification',
    );
  }
}
