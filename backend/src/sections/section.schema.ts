import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SectionDocument = HydratedDocument<Section>;

export enum NiveauSection {
  PS  = 'PS',  // Petite Section (3-4 ans)
  MS  = 'MS',  // Moyenne Section (4-5 ans)
  GS  = 'GS',  // Grande Section (5-6 ans)
  TPS = 'TPS', // Toute Petite Section (2-3 ans)
}

@Schema({ timestamps: true })
export class Section {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true })
  nom: string; // ex: "PS A", "MS Baobab"

  @Prop({ required: true, enum: NiveauSection })
  niveau: NiveauSection;

  @Prop({ type: Types.ObjectId, default: null })
  enseignantId: Types.ObjectId | null;

  @Prop({ min: 1, max: 40, default: 25 })
  capacite: number;

  @Prop({ required: true })
  anneeScol: string; // "2025-2026"

  @Prop({ default: true })
  active: boolean;
}

export const SectionSchema = SchemaFactory.createForClass(Section);
SectionSchema.index({ ecoleId: 1, anneeScol: 1 });
SectionSchema.index({ ecoleId: 1, nom: 1, anneeScol: 1 }, { unique: true });
