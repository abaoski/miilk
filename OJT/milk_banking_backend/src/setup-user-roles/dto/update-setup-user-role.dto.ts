import { PartialType } from '@nestjs/swagger';
import { CreateSetupUserRoleDto } from './create-setup-user-role.dto';

export class UpdateSetupUserRoleDto extends PartialType(
  CreateSetupUserRoleDto,
) {}
