import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Patient, PatientDocument } from './schemas/patient.schema';
import { UsersService } from 'src/users/users.service';
import {
  DoctorRequest,
  DoctorRequestDocument,
} from './schemas/doctor-request.schema';
import { Appointment, AppointmentDocument } from './schemas/appointment.schema';
//import * as bcrypt from 'bcrypt';

@Injectable()
export class PatientsService {
  constructor(
    @InjectModel(Patient.name)
    private readonly patientModel: Model<PatientDocument>,

    @InjectModel(DoctorRequest.name)
    private readonly doctorRequestModel: Model<DoctorRequestDocument>,

    @InjectModel(Appointment.name)
    private readonly appointmentModel: Model<AppointmentDocument>,

    private readonly usersService: UsersService,
  ) {}

  async create(
    userId: string,
    data: Partial<Patient>,
  ): Promise<PatientDocument> {
    const patient = new this.patientModel({
      userId: new Types.ObjectId(userId),
      ...data,
    });

    return patient.save();
  }


async doctorCreatePatient(
  doctorId: string,
  data: any,
): Promise<PatientDocument> {
  // Check if email already exists
  const existingUser = await this.usersService.findByEmail(data.email);
  if (existingUser) {
    throw new ConflictException('Email already in use');
  }

  // Create the user
  const user = await this.usersService.create({
    email: data.email,
    password: "#########", // Default password, you may hash or generate one
    role: 'patient',
    isVerified: true,
  });

  // Create patient linked to doctor
  const patient = new this.patientModel({
    doctorId: new Types.ObjectId(doctorId),
    userId: user._id,
    ...data,
  });

  return patient.save();
}


 async findByDoctor(doctorId: string): Promise<PatientDocument[]> {
  return this.patientModel
    .find({ doctorId: new Types.ObjectId(doctorId) })
    .sort({ createdAt: -1 }) // newest first
    .exec();
}

  async findByUserId(userId: string): Promise<PatientDocument | null> {
    return this.patientModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .exec();
  }

  async requestDoctor(patientUserId: string, doctorId: string) {
    const existing = await this.doctorRequestModel.findOne({
      patientId: patientUserId,
      doctorId,
    });

    if (existing) {
      return existing;
    }

    return this.doctorRequestModel.create({
      patientId: patientUserId,
      doctorId,
    });
  }

  async requestAppointment(
    doctorID: string,
    data: {
      patientId: string;
      appointmentDate: string;
      appointmentTime: string;
      reason?: string;
    },
  ) {
    return this.appointmentModel.create({
      patientId: data.patientId,
      doctorId: doctorID,
      appointmentDate: new Date(data.appointmentDate),
      appointmentTime: data.appointmentTime,
      reason: data.reason,
    });
  }

 async findAppointmentsByDoctor(
  doctorId: string,
): Promise<any[]> {
  return this.appointmentModel
    .find({
      doctorId,
    })
    .populate({
      path: 'patientId',
      select: '_id firstName lastName',
    })
    .sort({ appointmentDate: -1 }) // newest first
    .select('_id patientId appointmentDate appointmentTime status')
    .lean()
    .exec();
}

}
