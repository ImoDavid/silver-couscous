import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type LogDocument = Log & Document;

@Schema({ timestamps: true })
export class Log {
  @Prop({ required: true })
  level: "info" | "warn" | "error" | "debug";

  @Prop({ required: true })
  message: string;

  @Prop()
  activity?: string;

  @Prop()
  userId?: string;

  @Prop()
  requestId?: string;

  @Prop()
  source?: string;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const LogSchema = SchemaFactory.createForClass(Log);
