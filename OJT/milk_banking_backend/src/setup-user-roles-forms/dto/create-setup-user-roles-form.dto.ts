import { ApiProperty } from '@nestjs/swagger';
import { SetupUserForm } from 'src/setup-user-forms/entities/setup-user-form.entity';
import { SetupUserRole } from 'src/setup-user-roles/entities/setup-user-role.entity';

export class CreateSetupUserRolesFormDto {
  @ApiProperty()
  userrole: SetupUserRole;

  @ApiProperty()
  userform: SetupUserForm;
}
