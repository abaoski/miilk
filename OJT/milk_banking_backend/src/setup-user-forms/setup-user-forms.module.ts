import { Module } from '@nestjs/common';
import { SetupUserFormsService } from './setup-user-forms.service';
import { SetupUserFormsController } from './setup-user-forms.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sequencer } from 'src/_library/sequencer/entities/sequencer.entity';
import { SetupUserForm } from './entities/setup-user-form.entity';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';

@Module({
  imports: [TypeOrmModule.forFeature([SetupUserForm, Sequencer])],
  controllers: [SetupUserFormsController],
  providers: [SetupUserFormsService, SequencerService],
})
export class SetupUserFormsModule {}
