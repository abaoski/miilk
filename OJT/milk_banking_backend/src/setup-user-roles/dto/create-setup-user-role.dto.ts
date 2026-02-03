import { ApiProperty } from '@nestjs/swagger';
import { SetupUserRolesForm } from 'src/setup-user-roles-forms/entities/setup-user-roles-form.entity';

export class CreateSetupUserRoleDto {
  @ApiProperty()
  code: string;

  @ApiProperty()
  sequence: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  userroleform: SetupUserRolesForm[];
}
