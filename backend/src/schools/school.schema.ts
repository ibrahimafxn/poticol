import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SchoolDocument = HydratedDocument<School>;

export type TypeEtablissement = 'maternelle' | 'primaire' | 'college';
export type StatutEcole = 'trial' | 'active' | 'suspended';

@Schema({ timestamps: true, collection: 'schools' })
export class School {
  @Prop({ required: true })
  nom: string;

  @Prop({ required: true })
  ville: string;

  @Prop({ required: true, default: 'CI' })
  pays: string;

  @Prop({ required: true, enum: ['maternelle', 'primaire', 'college'], default: 'maternelle' })
  typeEtablissement: TypeEtablissement;

  @Prop({ required: true, unique: true, lowercase: true })
  adminEmail: string;

  @Prop({ required: true, enum: ['trial', 'active', 'suspended'], default: 'trial' })
  statut: StatutEcole;

  @Prop({ default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) })
  trialEndsAt: Date;

  @Prop({ default: 'XOF' })
  devise: string;

  @Prop({ type: String, default: null })
  telephone: string | null;

  @Prop({ type: String, default: null })
  adresse: string | null;

  @Prop({ type: String, default: null, index: true })
  setupToken: string | null;

  @Prop({ type: Date, default: null })
  setupTokenExpiresAt: Date | null;

  @Prop({ default: false })
  adminCompteActif: boolean;
}

export const SchoolSchema = SchemaFactory.createForClass(School);
SchoolSchema.index({ ville: 1, statut: 1 });
SchoolSchema.index({ adminEmail: 1 }, { unique: true });
