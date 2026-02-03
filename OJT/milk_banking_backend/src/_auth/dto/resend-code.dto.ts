import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ResendCodeDto {
  @ApiProperty({ example: 'user@example.com or +639123456789' })
  @IsString()
  @IsNotEmpty()
  identifier: string;
}
