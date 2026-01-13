import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Patient } from './patient.schema';

export type AppointmentDocument = Appointment & Document;

@Schema({ timestamps: true })
export class Appointment {
  @Prop({ type: Types.ObjectId, ref: Patient.name, required: true })
patientId: Types.ObjectId;


  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  doctorId: Types.ObjectId;

  @Prop({ required: true })
  appointmentDate: Date;


  @Prop({ required: true })
  appointmentTime: string;

  @Prop({
    enum: ['pending', 'approved', 'cancelled'],
    default: 'pending',
  })
  status: string;

  @Prop()
  reason?: string;
}

export const AppointmentSchema =
  SchemaFactory.createForClass(Appointment);
