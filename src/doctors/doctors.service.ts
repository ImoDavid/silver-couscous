import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Doctor, DoctorDocument } from './schemas/doctor.schema';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectModel(Doctor.name)
    private readonly doctorModel: Model<DoctorDocument>,
  ) {}

  async create(userId: string, data: Partial<Doctor>) {
    return new this.doctorModel({
      userId: new Types.ObjectId(userId),
      ...data,
    }).save();
  }

  async findByUserId(userId: string) {
    return this.doctorModel
      .findOne({
        userId: new Types.ObjectId(userId),
      })
      .lean()
     .exec();
  }

  // =============================
  // APPOINTMENTS
  // =============================
  async getAppointmentRequests(doctorId: string) {
    return this.doctorModel
      .findOne({ userId: doctorId })
      .populate('appointments');
  }

  // async acceptAppointment(doctorId: string, appointmentId: string) {
  //   return this.updateAppointmentStatus(
  //     doctorId,
  //     appointmentId,
  //     'accepted',
  //   );
  // }

  // async cancelAppointment(doctorId: string, appointmentId: string) {
  //   return this.updateAppointmentStatus(
  //     doctorId,
  //     appointmentId,
  //     'cancelled',
  //   );
  // }

  // async scheduleAppointment(
  //   doctorId: string,
  //   dto: { appointmentId: string; scheduledDate: string },
  // ) {
  //   return this.updateAppointmentStatus(
  //     doctorId,
  //     dto.appointmentId,
  //     'scheduled',
  //     dto.scheduledDate,
  //   );
  // }

  // private async updateAppointmentStatus(
  //   doctorId: string,
  //   appointmentId: string,
  //   status: string,
  //   scheduledDate?: string,
  // ) {
  //   const doctor = await this.findByUserId(doctorId);
  //   if (!doctor) throw new BadRequestException('Doctor not found');

  //   const appointment = doctor.appointments.id(appointmentId);
  //   if (!appointment)
  //     throw new BadRequestException('Appointment not found');

  //   appointment.status = status;
  //   if (scheduledDate) {
  //     appointment.scheduledDate = new Date(scheduledDate);
  //   }

  //   return doctor.save();
  // }
}
