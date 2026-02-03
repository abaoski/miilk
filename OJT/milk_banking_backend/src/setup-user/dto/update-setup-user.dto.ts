import { PartialType } from '@nestjs/swagger';
import { CreateSetupUserDto } from './create-setup-user.dto';

export class UpdateSetupUserDto extends PartialType(CreateSetupUserDto) {}
