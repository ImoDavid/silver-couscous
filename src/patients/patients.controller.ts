import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBody,
} from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { DoctorsService } from '../doctors/doctors.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RequestDoctorDto } from './dto/request-doctor.dto';
import { RequestAppointmentDto } from './dto/request-appointment.dto';
import { LoggerService } from 'src/Logger/logger.service';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly doctorsService: DoctorsService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * ===============================
   * CREATE PATIENT (Doctor Only)
   * ===============================
   */
  @Post()
  @Roles('doctor')
  @ApiOperation({
    summary: 'Doctor creates a new patient',
    description:
      'Allows a doctor to create a patient account and associate the patient with themselves.',
  })
  @ApiBody({ type: CreatePatientDto })
  @ApiResponse({
    status: 201,
    description: 'Patient successfully created',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – doctor role required',
  })
  async createPatient(@Req() req, @Body() dto: CreatePatientDto) {
  const doctor = await this.doctorsService.findByUserId(req.user.userId);

  const patient = await this.patientsService.doctorCreatePatient(
    doctor._id.toString(),
    {
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      dateOfBirth: new Date(dto.dateOfBirth),
      gender: dto.gender,
    },
  );

  // 🔹 Fire-and-forget logging (DO NOT await)
  this.logger.info("New Patient registered", {
    activity: "PATIENT_CREATE",
    userId: req.user.userId,
    source: "PatientsController",
    metadata: {
      patientId: patient._id.toString(),
    },
  });

  return patient;
}


  /**
   * ===============================
   * GET DOCTOR PATIENTS
   * ===============================
   */
  @Get()
  @Roles('doctor')
  @ApiOperation({
    summary: 'Doctor fetches all their patients',
    description:
      'Returns a list of all patients associated with the authenticated doctor.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of patients belonging to the doctor',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getMyPatients(@Req() req) {
    const doctor = await this.doctorsService.findByUserId(
      req.user.userId,
    );

    return this.patientsService.findByDoctor(
      doctor._id.toString(),
    );
  }

  /**
   * ===============================
   * REQUEST DOCTOR (Patient)
   * ===============================
   */
  @Post('request-doctor')
  @Roles('patient')
  @ApiOperation({
    summary: 'Patient requests a doctor',
    description:
      'Allows a patient to send a doctor request. The request will be pending until approved.',
  })
  @ApiBody({ type: RequestDoctorDto })
  @ApiResponse({
    status: 201,
    description: 'Doctor request successfully created',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request or duplicate request',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – patient role required',
  })
  async requestDoctor(
    @Req() req,
    @Body() dto: RequestDoctorDto,
  ) {
    return this.patientsService.requestDoctor(
      req.user.userId,
      dto.doctorId,
    );
  }

  /**
   * ===============================
   * REQUEST APPOINTMENT (Patient)
   * ===============================
   */
  @Post('create-appointment')
  @Roles('doctor')
  @ApiOperation({
    summary: 'Patient requests an appointment',
    description:
      'Allows a patient to request an appointment with a doctor.',
  })
  @ApiBody({ type: RequestAppointmentDto })
  @ApiResponse({
    status: 201,
    description: 'Appointment request successfully created',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid appointment data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden – patient role required',
  })
  async requestAppointment(
  @Req() req,
  @Body() dto: RequestAppointmentDto,
  ) {
    console.log(req.user.userId)
  const appointment = await this.patientsService.requestAppointment(
    req.user.userId,
    dto,
  );

  // 🔹 Fire-and-forget audit log
  this.logger.info("Appointment created", {
    activity: "APPOINTMENT_CREATED",
    userId: req.user.userId,
    source: "PatientsController",
    metadata: {
      appointmentId: appointment._id?.toString(),
    },
  });

  return appointment;
  }
  
  /**
 * ===============================
 * GET DOCTOR APPOINTMENTS
 * ===============================
 */
@Get('appointments')
@Roles('doctor')
@ApiOperation({
  summary: 'Doctor fetches all their appointments',
  description:
    'Returns all appointments associated with the authenticated doctor.',
})
@ApiResponse({
  status: 200,
  description: 'List of appointments for the doctor',
})
@ApiResponse({
  status: 401,
  description: 'Unauthorized',
})
@ApiResponse({
  status: 403,
  description: 'Forbidden – doctor role required',
})
async getMyAppointments(@Req() req) {
  

  const appointments =
    await this.patientsService.findAppointmentsByDoctor(
      req.user.userId,
    );

  

  return appointments;
}


}
