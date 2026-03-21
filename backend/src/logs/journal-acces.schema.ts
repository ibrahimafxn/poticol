import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type JournalAccesDocument = JournalAcces & Document;

export enum ActionLog {
  LOGIN               = 'LOGIN',
  ACCESS_SANTE        = 'ACCESS_SANTE',
  UPDATE_SANTE        = 'UPDATE_SANTE',
  ACCESS_FAMILLE      = 'ACCESS_FAMILLE',
  UPDATE_FAMILLE      = 'UPDATE_FAMILLE',
  ACCESS_CONSENTEMENT = 'ACCESS_CONSENTEMENT',
  CREATE_CONSENTEMENT = 'CREATE_CONSENTEMENT',
  REVOKE_CONSENTEMENT = 'REVOKE_CONSENTEMENT',
  EXPORT              = 'EXPORT',
  DELETE              = 'DELETE',
}

@Schema({ collection: 'journal_acces' })
export class JournalAcces {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, enum: ActionLog })
  action: ActionLog;

  @Prop({ required: true })
  ressource: string;

  @Prop({ type: String, default: null })
  ipAddress: string | null;

  @Prop({ type: String, default: null })
  userAgent: string | null;

  @Prop({ default: () => new Date() })
  timestamp: Date;

  @Prop({ default: false })
  alerteGeneree: boolean;
}

export const JournalAccesSchema = SchemaFactory.createForClass(JournalAcces);

// TTL : purge automatique après 12 mois
JournalAccesSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31_536_000 });
// Index de lecture
JournalAccesSchema.index({ ecoleId: 1, userId: 1, timestamp: -1 });
