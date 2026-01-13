import { IsDateString, IsMongoId, IsOptional, IsString } from 'class-validator';

export class RequestAppointmentDto {
  @IsMongoId()
  patientId: string;

  @IsDateString()
  appointmentDate: string;

  @IsString()
  appointmentTime: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
