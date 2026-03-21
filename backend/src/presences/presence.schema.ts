import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PresenceDocument = Presence & Document;

export enum StatutPresence {
  PRESENT  = 'present',
  ABSENT   = 'absent',
  JUSTIFIE = 'justifie',
  CANTINE  = 'cantine',
}

@Schema({ timestamps: true, collection: 'presences' })
export class Presence {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true, enum: StatutPresence })
  statut: StatutPresence;

  @Prop({ type: String, default: null })
  note: string | null;

  @Prop({ required: true })
  saisiPar: string; // userId
}

export const PresenceSchema = SchemaFactory.createForClass(Presence);

PresenceSchema.index({ ecoleId: 1, eleveId: 1, date: -1 });
PresenceSchema.index({ ecoleId: 1, date: 1 });
// Unicité : un seul statut par élève par date
PresenceSchema.index({ eleveId: 1, date: 1 }, { unique: true });
