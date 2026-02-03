import { Module } from '@nestjs/common';
import { AuthService } from './_auth.service';
import { AuthController } from './_auth.controller';
import { SetupUserModule } from 'src/setup-user/setup-user.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SetupUser } from 'src/setup-user/entities/setup-user.entity';
import { Session } from './entities/session.entity'; // Use the new Session entity
import { Account } from './entities/account.entity';
import { Verification } from './entities/verification.entity';
import { VerificationService } from './verification.service';
import { AuditModule } from 'src/_library/audit/audit.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './auth';

@Module({
  imports: [
    SetupUserModule,
    ConfigModule,
    TypeOrmModule.forFeature([SetupUser, Session, Account, Verification]),
    BetterAuthModule.forRoot({ auth, disableGlobalAuthGuard: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 10, // 10 requests
      },
    ]),
    AuditModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, VerificationService],
  exports: [AuthService],
})
export class AuthModule {}
