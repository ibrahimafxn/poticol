import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type FacilityDocument = HydratedDocument<Facility>;

export enum TypeLocal {
  SALLE_CLASSE   = 'salle_classe',
  BUREAU         = 'bureau',
  CANTINE        = 'cantine',
  INFIRMERIE     = 'infirmerie',
  SALLE_REPOS    = 'salle_repos',
  BLOC_SANITAIRE = 'bloc_sanitaire',
  COUR           = 'cour',
  BIBLIOTHEQUE   = 'bibliotheque',
  SALLE_SPORT    = 'salle_sport',
  AUTRE          = 'autre',
}

export enum EtatLocal {
  BON         = 'bon',
  ACCEPTABLE  = 'acceptable',
  DEGRADE     = 'degrade',
}

@Schema({ timestamps: true, collection: 'facilities' })
export class Facility {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ required: true, enum: TypeLocal })
  type: TypeLocal;

  @Prop({ type: Number, default: null })
  superficie: number | null; // m²

  @Prop({ type: Number, default: null })
  capacite: number | null; // nb de personnes

  @Prop({ required: true, enum: EtatLocal, default: EtatLocal.BON })
  etat: EtatLocal;

  @Prop({ type: [String], default: [] })
  equipements: string[]; // ex: ["tableau noir", "ventilateur", "éclairage"]

  @Prop({ default: true })
  actif: boolean;
}

export const FacilitySchema = SchemaFactory.createForClass(Facility);
FacilitySchema.index({ ecoleId: 1, type: 1 });
