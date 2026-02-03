import { PartialType } from '@nestjs/swagger';
import { CreateSequencerDto } from './create-sequencer.dto';

export class UpdateSequencerDto extends PartialType(CreateSequencerDto) {}
