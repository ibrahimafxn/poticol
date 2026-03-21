import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PortfolioItemDocument = PortfolioItem & Document;

export enum TypeFichier {
  IMAGE    = 'image',
  DOCUMENT = 'document',
  AUDIO    = 'audio',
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
}

export const PortfolioItemSchema = SchemaFactory.createForClass(PortfolioItem);
PortfolioItemSchema.index({ ecoleId: 1, eleveId: 1 });
