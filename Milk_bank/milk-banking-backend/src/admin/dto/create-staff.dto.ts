import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';
import { UserRole } from '../../common/enums/user-role.enum';

export class CreateStaffDto {
  @ApiProperty({ example: 'staff@milkbank.com', description: 'The email address of the staff member' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @ApiProperty({ example: 'Jane', description: 'First name' })
  @IsString()
  @IsNotEmpty({ message: 'First name is required' })
  @Length(2, 50, { message: 'First name must be between 2 and 50 characters' })
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  @IsString()
  @IsNotEmpty({ message: 'Last name is required' })
  @Length(2, 50, { message: 'Last name must be between 2 and 50 characters' })
  lastName: string;

  @ApiProperty({ example: 'A', description: 'Middle initial', required: false })
  @IsString()
  @IsOptional()
  @Length(1, 5, { message: 'Middle initial must be between 1 and 5 characters' })
  middleInitial?: string;

  @ApiProperty({ example: 'ST01', description: 'Staff code', required: false })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({ example: '+1234567890', description: 'Phone number', required: false })
  @IsString()
  @IsOptional()
  @Matches(/^\+?[0-9\s-]{10,20}$/, { message: 'Phone number must be valid (e.g., +1234567890)' })
  phone?: string;

  @ApiProperty({ example: 'default.png', description: 'Profile photo', required: false })
  @IsString()
  @IsOptional()
  photo?: string;

  @ApiProperty({ example: 2, description: 'Account Level (1=Guest, 2=User, 3=Admin)', required: false })
  @IsOptional()
  level?: number;

  @ApiProperty({ enum: UserRole, example: UserRole.MILK_BANK_STAFF, description: 'Role of the staff member' })
  @IsEnum(UserRole, { message: 'Invalid role selected' })
  @IsNotEmpty({ message: 'Role is required' })
  role: UserRole;
}
