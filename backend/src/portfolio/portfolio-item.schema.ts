import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PortfolioItemDocument = PortfolioItem & Document;

export enum TypeFichier {
  IMAGE    = 'image',
  DOCUMENT = 'document',
  AUDIO    = 'audio',
  VIDEO    = 'video',
}

export enum DomaineApprentissage {
  LANGAGE      = 'Langage',
  MATHS        = 'Mathématiques',
  ARTISTIQUE   = 'Activités artistiques',
  PHYSIQUE     = 'Éducation physique',
  MONDE        = 'Découverte du monde',
  VIE_CLASSE   = 'Comportement / Vie de classe',
}

@Schema({ timestamps: true, collection: 'portfolio_items' })
export class PortfolioItem {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({ required: true })
  titre: string;

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ required: true, enum: TypeFichier })
  typeFichier: TypeFichier;

  @Prop({ required: true })
  minioPath: string; // chemin dans MinIO

  @Prop({ required: true })
  ajoutePar: string; // userId

  // Domaine pédagogique (programme cycle 1)
  @Prop({ type: String, enum: DomaineApprentissage, default: null })
  domaine: DomaineApprentissage | null;

  // Compétences du référentiel liées à cette réalisation
  @Prop({ type: [Types.ObjectId], default: [] })
  competenceIds: Types.ObjectId[];

  // Commentaire de l'enseignant visible par les parents
  @Prop({ type: String, default: null })
  commentaireEnseignant: string | null;

  // Auto-évaluation : 1 = pas encore, 2 = en cours, 3 = acquis
  @Prop({ type: Number, min: 1, max: 3, default: null })
  niveauEleve: number | null;
}

export const PortfolioItemSchema = SchemaFactory.createForClass(PortfolioItem);
PortfolioItemSchema.index({ ecoleId: 1, eleveId: 1 });
