import { ApiProperty } from '@nestjs/swagger';

export class CreateSequencerDto {
  @ApiProperty()
  sequence: number;

  @ApiProperty()
  g_sequence: number;

  @ApiProperty()
  module: string;

  @ApiProperty()
  module_type: string;
}
