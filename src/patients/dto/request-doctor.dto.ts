import { IsMongoId } from 'class-validator';

export class RequestDoctorDto {
  @IsMongoId()
  doctorId: string;
}
