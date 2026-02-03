import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'johndoe' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: '+639123456789', required: false })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: 'John', required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ example: 'Doe', required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ example: 'M', required: false })
  @IsString()
  @IsOptional()
  middleInitial?: string;

  @ApiProperty({ example: '25', required: false })
  @IsString()
  @IsOptional()
  age?: string;

  @ApiProperty({ example: 'Male', required: false })
  @IsString()
  @IsOptional()
  sex?: string;

  @ApiProperty({ example: '2000-01-01', required: false })
  @IsOptional()
  dateOfBirth?: Date;

  @ApiProperty({ example: '123 Street', required: false })
  @IsString()
  @IsOptional()
  completeAddress?: string;

  @ApiProperty({ example: 'Philippines', required: false })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiProperty({ example: 'Region VII', required: false })
  @IsString()
  @IsOptional()
  region?: string;

  @ApiProperty({ example: 'Cebu', required: false })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiProperty({ example: 'Cebu City', required: false })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ example: 'Barangay 1', required: false })
  @IsString()
  @IsOptional()
  barangay?: string;

  @ApiProperty({ example: '6000', required: false })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiProperty({
    example: true,
    required: false,
    description: 'Indicates that the user agreed to the Terms and Conditions',
  })
  @IsBoolean()
  @IsOptional()
  acceptTerms?: boolean;
}
