import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EvenementDocument = HydratedDocument<Evenement>;

export enum TypeEvenement {
  REUNION  = 'REUNION',
  SORTIE   = 'SORTIE',
  CONGE    = 'CONGE',
  EXAMEN   = 'EXAMEN',
  AUTRE    = 'AUTRE',
}

@Schema({ timestamps: true })
export class Evenement {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true })
  titre: string;

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ required: true })
  dateDebut: Date;

  @Prop({ required: true })
  dateFin: Date;

  @Prop({ required: true, enum: TypeEvenement })
  type: TypeEvenement;

  @Prop({ type: Types.ObjectId, default: null })
  sectionId: Types.ObjectId | null; // null = événement école entière

  @Prop({ type: Types.ObjectId, required: true })
  creePar: Types.ObjectId;

  @Prop({ default: true })
  visibleParents: boolean; // false = visible staff uniquement
}

export const EvenementSchema = SchemaFactory.createForClass(Evenement);
EvenementSchema.index({ ecoleId: 1, dateDebut: 1, dateFin: 1 });
