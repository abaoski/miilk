import { Module } from '@nestjs/common';
import { SetupUserRolesService } from './setup-user-roles.service';
import { SetupUserRolesController } from './setup-user-roles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sequencer } from 'src/_library/sequencer/entities/sequencer.entity';
import { SetupUserRolesForm } from 'src/setup-user-roles-forms/entities/setup-user-roles-form.entity';
import { SetupUserRole } from './entities/setup-user-role.entity';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SetupUserRole, SetupUserRolesForm, Sequencer]),
  ],
  controllers: [SetupUserRolesController],
  providers: [SetupUserRolesService, SequencerService],
})
export class SetupUserRolesModule {}
