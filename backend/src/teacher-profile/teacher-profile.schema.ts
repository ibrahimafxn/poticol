import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TeacherProfileDocument = HydratedDocument<TeacherProfile>;

export enum StatutEmploi {
  CDI         = 'CDI',
  CDD         = 'CDD',
  VACATAIRE   = 'vacataire',
  CONTRACTUEL = 'contractuel',
  BENEVOLE    = 'benevole',
}

export enum NiveauDiplome {
  SANS_DIPLOME = 'sans_diplome',
  BEPC         = 'BEPC',
  BAC          = 'BAC',
  BTS          = 'BTS',
  LICENCE      = 'licence',
  MASTER       = 'master',
  DOCTORAT     = 'doctorat',
  CAFPE        = 'CAFPE',  // Certificat d'Aptitude aux Fonctions de Professeur des Écoles
  CEAP         = 'CEAP',   // Certificat Élémentaire d'Aptitude Pédagogique (CI)
  CAP          = 'CAP',
}

@Schema({ _id: false })
class Diplome {
  @Prop({ required: true, enum: NiveauDiplome })
  niveau: NiveauDiplome;

  @Prop({ type: String, default: null })
  institution: string | null;

  @Prop({ type: Number, default: null })
  anneeObtention: number | null;

  @Prop({ type: String, default: null })
  intitule: string | null;
}

@Schema({ timestamps: true, collection: 'teacher_profiles' })
export class TeacherProfile {
  @Prop({ type: Types.ObjectId, required: true })
  ecoleId: Types.ObjectId;

  // Référence vers User (rôle ENSEIGNANT)
  @Prop({ type: Types.ObjectId, required: true, unique: true })
  enseignantId: Types.ObjectId;

  @Prop({ required: true, enum: StatutEmploi, default: StatutEmploi.CDI })
  statutEmploi: StatutEmploi;

  @Prop({ type: [Diplome], default: [] })
  diplomes: Diplome[];

  @Prop({ type: String, default: null })
  specialisation: string | null;

  @Prop({ type: Number, default: null })
  anneeExperience: number | null;

  @Prop({ type: Date, default: null })
  dateEmbauche: Date | null;

  // Diplôme le plus élevé — dénormalisé pour les agrégations STATMEN
  @Prop({ type: String, enum: NiveauDiplome, default: null })
  diplomePrincipal: NiveauDiplome | null;
}

export const TeacherProfileSchema = SchemaFactory.createForClass(TeacherProfile);
TeacherProfileSchema.index({ ecoleId: 1 });
