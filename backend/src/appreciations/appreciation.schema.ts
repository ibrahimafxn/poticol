import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AppreciationDocument = Appreciation & Document;

@Schema({ timestamps: true, collection: 'appreciations' })
export class Appreciation {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true })
  periode: string;

  @Prop({ required: true })
  auteurId: string;

  @Prop({ required: true })
  texte: string;
}

export const AppreciationSchema = SchemaFactory.createForClass(Appreciation);
AppreciationSchema.index({ eleveId: 1, periode: 1 });
AppreciationSchema.index({ ecoleId: 1, eleveId: 1, periode: 1 });
