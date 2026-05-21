import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type NotificationDocument = HydratedDocument<Notification>;

export enum TypeNotification {
  NOUVEAU_MESSAGE        = 'NOUVEAU_MESSAGE',
  PRESENCE_ENREGISTREE   = 'PRESENCE_ENREGISTREE',
  ABSENCE_ENREGISTREE    = 'ABSENCE_ENREGISTREE',
  PHOTO_AJOUTEE          = 'PHOTO_AJOUTEE',
  EVENEMENT_AJOUTE       = 'EVENEMENT_AJOUTE',
  DEVOIR_AJOUTE          = 'DEVOIR_AJOUTE',
  NOUVEAU_ACQUIS         = 'NOUVEAU_ACQUIS',
  CONSENTEMENT_EXPIRE    = 'CONSENTEMENT_EXPIRE',
  EXPORT_DISPONIBLE      = 'EXPORT_DISPONIBLE',
  ALERTE_ACCES           = 'ALERTE_ACCES',
}

export enum PrioriteNotification {
  NORMALE   = 'NORMALE',
  IMPORTANTE = 'IMPORTANTE',
  URGENTE   = 'URGENTE',
}

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: false } })
export class Notification {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  destinataireId: Types.ObjectId;

  @Prop({ required: true, enum: TypeNotification })
  type: TypeNotification;

  @Prop({ required: true, enum: PrioriteNotification, default: PrioriteNotification.NORMALE })
  priorite: PrioriteNotification;

  @Prop({ required: true })
  titre: string;

  @Prop({ required: true })
  corps: string;

  @Prop({ type: Types.ObjectId, default: null })
  ressourceId: Types.ObjectId | null; // id de l'entité concernée (message, élève…)

  @Prop({ type: String, default: null, index: true })
  dedupeKey: string | null;

  @Prop({ default: false })
  lue: boolean;

  @Prop({ type: Date, required: true, index: { expireAfterSeconds: 0 } })
  expireAt: Date; // TTL 90 jours
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ ecoleId: 1, destinataireId: 1, createdAt: -1 });
NotificationSchema.index(
  { ecoleId: 1, destinataireId: 1, dedupeKey: 1 },
  { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } },
);
