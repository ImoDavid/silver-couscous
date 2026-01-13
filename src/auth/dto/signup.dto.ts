import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  MinLength,
  ValidateIf,
  IsOptional,
  IsString,
  IsDateString,
} from 'class-validator';

export class SignupDto {
  @ApiProperty({ example: 'doctor@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!' })
  @MinLength(8)
  password: string;

  @ApiProperty({ enum: ['doctor', 'patient'] })
  @IsIn(['doctor', 'patient'])
  role: 'doctor' | 'patient';

  // -------- Doctor Fields --------
  @ValidateIf(o => o.role === 'doctor')
  @IsString()
  lastName?: string;

    @ValidateIf(o => o.role === 'doctor')
  @IsString()
  firstName?: string;

  @ValidateIf(o => o.role === 'doctor')
  @IsOptional()
  @IsString()
  specialization?: string;

  @ValidateIf(o => o.role === 'doctor')
  @IsOptional()
  @IsString()
  phone?: string;



  @ValidateIf(o => o.role === 'patient')
  @IsDateString()
  dateOfBirth?: string;

  @ValidateIf(o => o.role === 'patient')
  @IsOptional()
  @IsIn(['male', 'female', 'other'])
  gender?: 'male' | 'female' | 'other';

  @ValidateIf(o => o.role === 'patient')
  @IsString()
  doctorId?: string;
}
