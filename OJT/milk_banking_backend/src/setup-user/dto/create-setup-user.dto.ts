import { ApiProperty } from '@nestjs/swagger';
import { SetupUserRole } from 'src/setup-user-roles/entities/setup-user-role.entity';

export class CreateSetupUserDto {
  @ApiProperty()
  code: string;

  @ApiProperty()
  sequence: number;

  @ApiProperty()
  user_sequence: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  username: string;

  @ApiProperty()
  password: string;

  @ApiProperty()
  type: number;

  @ApiProperty()
  role: string;

  @ApiProperty()
  level: number;

  @ApiProperty()
  userrole: SetupUserRole;
}
