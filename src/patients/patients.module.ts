// patients.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Patient, PatientSchema } from './schemas/patient.schema';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';
import { DoctorsModule } from '../doctors/doctors.module';
import { UsersModule } from 'src/users/users.module';
import { DoctorRequest, DoctorRequestSchema } from './schemas/doctor-request.schema';
import { Appointment, AppointmentSchema } from './schemas/appointment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Patient.name, schema: PatientSchema },
    ]),
      MongooseModule.forFeature([
      { name: DoctorRequest.name, schema: DoctorRequestSchema },
      ]),
        MongooseModule.forFeature([
      { name: Appointment.name, schema: AppointmentSchema },
    ]),
    DoctorsModule,
    UsersModule  ],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
