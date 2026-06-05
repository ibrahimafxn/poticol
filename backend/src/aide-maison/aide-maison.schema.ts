import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type GuidePedagogiqueDocument = HydratedDocument<GuidePedagogique>;
export type RecommandationParentaleDocument =
  HydratedDocument<RecommandationParentale>;
export type FeedbackAideMaisonDocument = HydratedDocument<FeedbackAideMaison>;

export enum StatutGuidePedagogique {
  BROUILLON = 'brouillon',
  VALIDE = 'valide',
  ARCHIVE = 'archive',
}

export enum StatutRecommandationParentale {
  CANDIDATE = 'candidate',
  VALIDEE = 'validee',
  PUBLIEE = 'publiee',
  REFUSEE = 'refusee',
}

export enum SourceDiagnosticPedagogique {
  ACQUIS = 'acquis',
  EVALUATION = 'evaluation',
}

export enum StatutFeedbackAideMaison {
  VU = 'vu',
  TERMINE = 'termine',
  UTILE = 'utile',
  DIFFICILE = 'difficile',
}

@Schema({ _id: false })
export class ActiviteMaison {
  @Prop({ required: true, trim: true })
  titre: string;

  @Prop({ required: true, trim: true })
  consigne: string;

  @Prop({ type: Number, default: 10, min: 1 })
  dureeMinutes: number;
}

@Schema({ timestamps: true, collection: 'guides_pedagogiques' })
export class GuidePedagogique {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  titre: string;

  @Prop({ type: String, default: null, trim: true })
  domaine: string | null;

  @Prop({ type: String, default: null, trim: true })
  matiere: string | null;

  @Prop({ type: String, default: null, trim: true })
  competence: string | null;

  @Prop({ type: String, default: 'FR', trim: true })
  langue: string;

  @Prop({ type: Number, default: 15, min: 1 })
  dureeMinutes: number;

  @Prop({ type: [String], default: [] })
  materiel: string[];

  @Prop({ required: true, trim: true })
  objectifParent: string;

  @Prop({ type: [ActiviteMaison], default: [] })
  activites: ActiviteMaison[];

  @Prop({
    required: true,
    enum: StatutGuidePedagogique,
    default: StatutGuidePedagogique.BROUILLON,
    index: true,
  })
  statut: StatutGuidePedagogique;

  @Prop({ type: Types.ObjectId, required: true })
  creePar: Types.ObjectId;

  @Prop({ type: Types.ObjectId, default: null })
  validePar: Types.ObjectId | null;

  @Prop({ type: Date, default: null })
  valideLe: Date | null;
}

export const GuidePedagogiqueSchema =
  SchemaFactory.createForClass(GuidePedagogique);
GuidePedagogiqueSchema.index({
  ecoleId: 1,
  statut: 1,
  domaine: 1,
  matiere: 1,
});

@Schema({ timestamps: true, collection: 'recommandations_parentales' })
export class RecommandationParentale {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({
    required: true,
    enum: SourceDiagnosticPedagogique,
    index: true,
  })
  source: SourceDiagnosticPedagogique;

  @Prop({ required: true, trim: true })
  domaine: string;

  @Prop({ type: String, default: null, trim: true })
  matiere: string | null;

  @Prop({ type: String, default: null, trim: true })
  competence: string | null;

  @Prop({ required: true, trim: true })
  motif: string;

  @Prop({ type: Number, required: true, min: 0, max: 100 })
  scorePriorite: number;

  @Prop({ type: Types.ObjectId, default: null, ref: GuidePedagogique.name })
  guideId: Types.ObjectId | null;

  @Prop({
    required: true,
    enum: StatutRecommandationParentale,
    default: StatutRecommandationParentale.CANDIDATE,
    index: true,
  })
  statut: StatutRecommandationParentale;

  @Prop({ type: Types.ObjectId, default: null })
  validePar: Types.ObjectId | null;

  @Prop({ type: Date, default: null })
  valideLe: Date | null;

  @Prop({ type: Date, default: null })
  publieLe: Date | null;

  @Prop({ type: String, default: null })
  motifRefus: string | null;
}

export const RecommandationParentaleSchema = SchemaFactory.createForClass(
  RecommandationParentale,
);
RecommandationParentaleSchema.index({
  ecoleId: 1,
  eleveId: 1,
  statut: 1,
});
RecommandationParentaleSchema.index({
  ecoleId: 1,
  eleveId: 1,
  source: 1,
  domaine: 1,
  matiere: 1,
  competence: 1,
});

@Schema({ timestamps: true, collection: 'feedback_aide_maison' })
export class FeedbackAideMaison {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  parentId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: RecommandationParentale.name,
    index: true,
  })
  recommandationId: Types.ObjectId;

  @Prop({ required: true, enum: StatutFeedbackAideMaison })
  statut: StatutFeedbackAideMaison;

  @Prop({ type: String, default: null, trim: true })
  commentaire: string | null;
}

export const FeedbackAideMaisonSchema =
  SchemaFactory.createForClass(FeedbackAideMaison);
FeedbackAideMaisonSchema.index({
  ecoleId: 1,
  recommandationId: 1,
  parentId: 1,
  statut: 1,
});
