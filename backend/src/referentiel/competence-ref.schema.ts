import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CompetenceRefDocument = CompetenceRef & Document;

export type NiveauSection = 'TPS' | 'PS' | 'MS' | 'GS';

@Schema({ timestamps: true, collection: 'referentiel_competences' })
export class CompetenceRef {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true, enum: ['TPS', 'PS', 'MS', 'GS'] })
  niveau: NiveauSection;

  @Prop({ required: true })
  domaine: string;

  @Prop({ required: true })
  libelle: string;

  @Prop({ default: 0 })
  ordre: number;

  @Prop({ type: [String], default: [] })
  photos: string[]; // tableau de minioPath (ex: "competences/abc123/photo1.jpg")
}

export const CompetenceRefSchema = SchemaFactory.createForClass(CompetenceRef);
CompetenceRefSchema.index({ ecoleId: 1, niveau: 1, ordre: 1 });
