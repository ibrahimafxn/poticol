import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EmploiDuTempsDocument = EmploiDuTemps & Document;

@Schema({ timestamps: true, collection: 'emploi_du_temps' })
export class EmploiDuTemps {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  sectionId: Types.ObjectId;

  @Prop({ required: true, min: 0, max: 4 })
  jour: number; // 0=Lundi 1=Mardi 2=Mercredi 3=Jeudi 4=Vendredi

  @Prop({ required: true })
  heureDebut: string; // HH:MM

  @Prop({ required: true })
  heureFin: string; // HH:MM

  @Prop({ required: true })
  matiere: string;

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ type: String, default: '#1565c0' })
  couleur: string;
}

export const EmploiDuTempsSchema = SchemaFactory.createForClass(EmploiDuTemps);
EmploiDuTempsSchema.index({ sectionId: 1, jour: 1, heureDebut: 1 });
EmploiDuTempsSchema.index({ ecoleId: 1, sectionId: 1 });
