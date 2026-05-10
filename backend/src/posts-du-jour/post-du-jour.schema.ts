import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PostDuJourDocument = PostDuJour & Document;

@Schema({ timestamps: true, collection: 'posts_du_jour' })
export class PostDuJour {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  sectionId: Types.ObjectId;

  @Prop({ required: true })
  date: string; // YYYY-MM-DD

  @Prop({ required: true })
  minioPath: string;

  @Prop({ type: String, default: null })
  legende: string | null;

  @Prop({ required: true })
  auteurId: string;
}

export const PostDuJourSchema = SchemaFactory.createForClass(PostDuJour);
// Un seul post par section par jour — upsert pattern
PostDuJourSchema.index({ sectionId: 1, date: 1 }, { unique: true });
PostDuJourSchema.index({ ecoleId: 1, date: 1 });
