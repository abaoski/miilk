import { ApiProperty } from '@nestjs/swagger';

export class CreateSetupUserFormDto {
  @ApiProperty()
  code: string;

  @ApiProperty()
  sequence: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  parent_form: string;

  @ApiProperty()
  form: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  route: string;
}
