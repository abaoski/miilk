import { ApiProperty } from '@nestjs/swagger';
import { SetupUser } from 'src/setup-user/entities/setup-user.entity';

export class CreateTransactionDto {
  @ApiProperty()
  code: string;

  @ApiProperty()
  sequence: number;

  @ApiProperty()
  module: string;

  @ApiProperty()
  module_type: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  prepared_by: SetupUser;

  @ApiProperty()
  checked_by: SetupUser;

  @ApiProperty()
  approved_by: SetupUser;
}
