import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MessageDocument = HydratedDocument<Message>;

export enum TypeMessage {
  TEXTE = 'texte',
  VOCAL = 'vocal',
}

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: false } })
export class Message {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  expediteurId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  destinataireId: Types.ObjectId;

  @Prop({ required: true })
  sujet: string;

  @Prop({ required: true })
  corps: string; // chiffré AES-256

  @Prop({ enum: TypeMessage, default: TypeMessage.TEXTE, index: true })
  type: TypeMessage;

  @Prop({ type: String, default: null })
  audioMinioPath: string | null;

  @Prop({ type: String, default: null })
  audioMimeType: string | null;

  @Prop({ type: Number, default: null })
  audioDurationSeconds: number | null;

  @Prop({ type: Number, default: null })
  audioSizeBytes: number | null;

  @Prop({ default: false })
  lu: boolean;

  @Prop({ type: Date, required: true, index: { expireAfterSeconds: 0 } })
  expireAt: Date; // TTL auto — 1 an après création
}

export const MessageSchema = SchemaFactory.createForClass(Message);
MessageSchema.index({ ecoleId: 1, destinataireId: 1, createdAt: -1 });
MessageSchema.index({ ecoleId: 1, expediteurId: 1, createdAt: -1 });
