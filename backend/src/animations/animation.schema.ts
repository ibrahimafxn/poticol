import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AnimationDocument = Animation & Document;

export interface AnimationMedia {
  minioPath: string;
  type: 'photo' | 'video';
  legende: string | null;
}

@Schema({ timestamps: true, collection: 'animations_pedagogiques' })
export class Animation {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ required: true })
  titre: string;

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  sectionId: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  eleveId: Types.ObjectId | null;

  @Prop({
    type: [
      {
        minioPath: String,
        type: String,
        legende: { type: String, default: null },
      },
    ],
    default: [],
  })
  medias: AnimationMedia[];

  @Prop({ required: true })
  createdBy: string; // userId
}

export const AnimationSchema = SchemaFactory.createForClass(Animation);
AnimationSchema.index({ ecoleId: 1, createdAt: -1 });
AnimationSchema.index({ ecoleId: 1, sectionId: 1 });
