import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EleveDocument = Eleve & Document;

@Schema({ _id: false })
export class SanteSubdoc {
  @Prop({ type: String, default: null })
  allergies: string | null;       // chiffré AES-256

  @Prop({ type: String, default: null })
  pathologies: string | null;     // chiffré AES-256

  @Prop({ type: String, default: null })
  traitements: string | null;     // chiffré AES-256

  @Prop({ type: String, default: null })
  medecinContact: string | null;  // chiffré AES-256

  @Prop({ type: Date, default: null })
  updatedAt: Date | null;
}

export enum TypeResponsable {
  PERE = 'pere',
  MERE = 'mere',
  TUTEUR = 'tuteur',
}

@Schema({ _id: true })
export class PersonneAutoriseeRetrait {
  @Prop({ required: true, trim: true })
  prenom: string;

  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ type: String, default: null })
  telephone: string | null;

  @Prop({ required: true, trim: true })
  lienAvecEnfant: string; // "nourrice", "grand-mère", "chauffeur"…

  @Prop({ type: String, default: null })
  photoMinioPath: string | null;
}

@Schema({ _id: false })
export class ResponsableLegalSubdoc {
  @Prop({ required: true, enum: TypeResponsable })
  type: TypeResponsable;

  @Prop({ required: true, trim: true })
  prenom: string;

  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ type: String, default: null })
  telephone: string | null;

  @Prop({ type: String, default: null })
  email: string | null;

  @Prop({ type: String, default: null })
  adresse: string | null;

  @Prop({ type: String, default: null })
  situationFamiliale: string | null;  // chiffré AES-256

  @Prop({ default: false })
  autoriteParentale: boolean;
}

@Schema({ _id: false })
class ConsentementImage {
  @Prop({ required: true })
  accord: boolean;

  @Prop()
  dateSignature?: Date;

  @Prop()
  fichierSigneUrl?: string;

  @Prop({ type: Date, default: null })
  dateRetrait: Date | null;
}

@Schema({
  timestamps: true,
  collection: 'eleves',
})
export class Eleve {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  prenom: string;

  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ required: true })
  dateNaissance: Date;

  @Prop({ required: true, enum: ['Garçon', 'Fille'] })
  genre: 'Garçon' | 'Fille';

  @Prop({ type: Types.ObjectId })
  sectionId?: Types.ObjectId;

  // Chemin objet MinIO — URL signée générée à la volée, jamais stockée
  @Prop({ type: String, default: null })
  photoMinioPath: string | null;

  @Prop({ default: true })
  actif: boolean;

  @Prop({ default: false })
  inscritCantine: boolean;

  // Requis par la campagne STATMEN (effectifs par nationalité)
  @Prop({ type: String, default: 'CI' })
  nationalite: string;

  // IDs des parents/tuteurs liés à cet élève (pour filtre RBAC PARENT)
  @Prop({ type: [Types.ObjectId], default: [] })
  parentIds: Types.ObjectId[];

  @Prop({ type: [ResponsableLegalSubdoc], default: [] })
  responsablesLegaux: ResponsableLegalSubdoc[];

  @Prop({ type: [PersonneAutoriseeRetrait], default: [] })
  personnesAutorisees: PersonneAutoriseeRetrait[];

  @Prop({ type: SanteSubdoc, default: null })
  sante: SanteSubdoc | null;

  @Prop({ type: ConsentementImage, default: null })
  consentementImage: ConsentementImage | null;
}

export const EleveSchema = SchemaFactory.createForClass(Eleve);

// Index composites pour performance + isolation multi-tenant
EleveSchema.index({ ecoleId: 1, actif: 1 });
EleveSchema.index({ ecoleId: 1, sectionId: 1 });
