import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type VieQuotidienneDocument = VieQuotidienne & Document;

export enum Repas {
  RIEN = 'rien',
  PEU = 'peu',
  BIEN = 'bien',
  TOUT = 'tout',
}
export enum Sieste {
  AUCUNE = 'aucune',
  COURTE = 'courte',
  NORMALE = 'normale',
  LONGUE = 'longue',
}
export enum Humeur {
  TRISTE = 'triste',
  NEUTRE = 'neutre',
  HEUREUX = 'heureux',
  EXCITE = 'excite',
  FATIGUE = 'fatigue',
}

@Schema({ timestamps: true, collection: 'vie_quotidienne' })
export class VieQuotidienne {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({ required: true })
  date: string; // YYYY-MM-DD

  @Prop({ type: String, enum: Repas, default: null })
  repas: Repas | null;

  /** Détail cantine visible par les parents dans l'historique repas. */
  @Prop({ type: [String], default: [] })
  menuCantine: string[];

  @Prop({ type: String, default: null })
  platPrincipal: string | null;

  @Prop({ type: String, default: null })
  accompagnement: string | null;

  @Prop({ type: String, default: null })
  dessert: string | null;

  @Prop({ type: String, default: null })
  boisson: string | null;

  @Prop({ type: String, enum: Sieste, default: null })
  sieste: Sieste | null;

  @Prop({ type: String, enum: Humeur, default: null })
  humeur: Humeur | null;

  @Prop({ type: [String], default: [] })
  activites: string[];

  @Prop({ type: String, default: null })
  commentaire: string | null;

  @Prop({ type: Boolean, default: false })
  medicamentAdministre: boolean;

  @Prop({ type: String, default: null })
  noteMedicament: string | null;

  @Prop({ required: true })
  auteurId: string;
}

export const VieQuotidienneSchema =
  SchemaFactory.createForClass(VieQuotidienne);
VieQuotidienneSchema.index({ eleveId: 1, date: 1 }, { unique: true });
VieQuotidienneSchema.index({ ecoleId: 1, date: -1 });
