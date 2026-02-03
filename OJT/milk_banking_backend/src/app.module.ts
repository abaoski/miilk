import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeormConfigAsync } from './_configuration/typeorm.config';
import { SetupUserFormsModule } from './setup-user-forms/setup-user-forms.module';
import { SetupUserRolesModule } from './setup-user-roles/setup-user-roles.module';
import { SetupUserModule } from './setup-user/setup-user.module';
import { AuthModule } from './_auth/_auth.module';
import { LocationController } from './location.controller';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env'] }),
    TypeOrmModule.forRootAsync(TypeormConfigAsync),
    SetupUserFormsModule,
    SetupUserRolesModule,
    SetupUserModule,
    AuthModule,
    ActivityLogsModule,
  ],
  controllers: [AppController, LocationController],
  providers: [AppService],
})
export class AppModule {}
