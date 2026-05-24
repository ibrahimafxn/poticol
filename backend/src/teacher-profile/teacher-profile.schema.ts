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

/**
 * Rang académique indicatif des diplômes, utilisé pour dériver
 * `diplomePrincipal` (le plus élevé). Ordre ajustable selon le référentiel
 * MENA-CI ; sert uniquement à la comparaison, pas à un affichage.
 */
export const DIPLOME_RANG: Record<NiveauDiplome, number> = {
  [NiveauDiplome.SANS_DIPLOME]: 0,
  [NiveauDiplome.BEPC]:         1,
  [NiveauDiplome.CAP]:          1,
  [NiveauDiplome.CEAP]:         2,
  [NiveauDiplome.BAC]:          3,
  [NiveauDiplome.BTS]:          4,
  [NiveauDiplome.CAFPE]:        4,
  [NiveauDiplome.LICENCE]:      5,
  [NiveauDiplome.MASTER]:       6,
  [NiveauDiplome.DOCTORAT]:     7,
};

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

  // Référence vers User (rôle ENSEIGNANT). Unicité garantie par l'index
  // composé { ecoleId, enseignantId } défini plus bas.
  @Prop({ type: Types.ObjectId, required: true })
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
// Un seul profil par enseignant et par école — cohérent avec le filtre d'upsert.
TeacherProfileSchema.index({ ecoleId: 1, enseignantId: 1 }, { unique: true });
