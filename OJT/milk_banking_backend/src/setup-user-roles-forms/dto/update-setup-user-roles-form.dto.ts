import { PartialType } from '@nestjs/swagger';
import { CreateSetupUserRolesFormDto } from './create-setup-user-roles-form.dto';

export class UpdateSetupUserRolesFormDto extends PartialType(
  CreateSetupUserRolesFormDto,
) {}
