import { Module } from '@nestjs/common';
import { SetupUserService } from './setup-user.service';
import { SetupUserController } from './setup-user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SetupUser } from './entities/setup-user.entity';
import { Sequencer } from 'src/_library/sequencer/entities/sequencer.entity';
import { SequencerService } from 'src/_library/sequencer/sequencer.service';

@Module({
  imports: [TypeOrmModule.forFeature([SetupUser, Sequencer])],

  controllers: [SetupUserController],
  providers: [SetupUserService, SequencerService],
  exports: [SetupUserService],
})
export class SetupUserModule {}
