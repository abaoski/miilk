import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule, AuthGuard } from '@thallesp/nestjs-better-auth';
import { APP_GUARD } from '@nestjs/core';
import { auth } from './lib/auth';
import { AdminModule } from './admin/admin.module';
import { EmailModule } from './email/email.module';
import { UsersModule } from './users/users.module';
import { PasswordController } from './auth/password.controller';
import { PasswordChangeRequiredMiddleware } from './auth/middleware/password-change-required.middleware';
import { json } from 'express';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule.forRoot({ auth }),
    AdminModule,
    EmailModule,
    UsersModule,
  ],
  controllers: [PasswordController],
  providers: [
    /* {
      provide: APP_GUARD,
      useClass: AuthGuard,
    }, */
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(json())
      .exclude({ path: 'api/auth/(.*)', method: RequestMethod.ALL })
      .forRoutes('*');

    consumer
      .apply(PasswordChangeRequiredMiddleware)
      .forRoutes('*'); // Apply to all routes
  }
}
