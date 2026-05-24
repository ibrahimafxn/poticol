import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EvenementDocument = HydratedDocument<Evenement>;

export enum TypeEvenement {
  ACTIVITE    = 'ACTIVITE',    // Activité / projet pédagogique
  SORTIE      = 'SORTIE',      // Sortie scolaire
  REUNION     = 'REUNION',     // Réunion parents / staff
  RAPPEL      = 'RAPPEL',      // Rappel matériel, tenue, médicament
  CONGE       = 'CONGE',       // Fermeture / pont / vacances
  INTERVENANT = 'INTERVENANT', // Intervenant extérieur
  RYTHME      = 'RYTHME',      // Emploi du temps, atelier, sieste
  AUTRE       = 'AUTRE',
}

export enum Destinataires {
  ECOLE    = 'ecole',
  SECTION  = 'section',
  FAMILLES = 'familles',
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

  @Prop({ required: true, enum: Destinataires, default: Destinataires.ECOLE })
  destinataires: Destinataires;

  @Prop({ type: Types.ObjectId, default: null })
  sectionId: Types.ObjectId | null;

  @Prop({ type: String, default: null })
  coverMinioPath: string | null;

  @Prop({ type: Types.ObjectId, required: true })
  creePar: Types.ObjectId;

  @Prop({ default: true })
  visibleParents: boolean;
}

export const EvenementSchema = SchemaFactory.createForClass(Evenement);
EvenementSchema.index({ ecoleId: 1, dateDebut: 1, dateFin: 1 });
