import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PatientDocument = Patient & Document;

@Schema({ timestamps: true })
export class Patient {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Doctor',
    required: false,
  })
  doctorId: Types.ObjectId;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  dateOfBirth: Date;

  @Prop({ enum: ['male', 'female', 'other'] })
  gender?: 'male' | 'female' | 'other';

  @Prop({
    enum: [ 'active', 'inactive'],
    default: 'active',
  })
  status: string;
}

export const PatientSchema = SchemaFactory.createForClass(Patient);
