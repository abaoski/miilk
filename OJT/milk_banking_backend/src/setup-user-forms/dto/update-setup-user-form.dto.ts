import { PartialType } from '@nestjs/mapped-types';
import { CreateSetupUserFormDto } from './create-setup-user-form.dto';

export class UpdateSetupUserFormDto extends PartialType(
  CreateSetupUserFormDto,
) {}
