import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EleveDocument = Eleve & Document;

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

  @Prop({ type: Types.ObjectId })
  sectionId?: Types.ObjectId;

  // Chemin objet MinIO — URL signée générée à la volée, jamais stockée
  @Prop({ type: String, default: null })
  photoMinioPath: string | null;

  @Prop({ default: true })
  actif: boolean;

  // IDs des parents/tuteurs liés à cet élève (pour filtre RBAC PARENT)
  @Prop({ type: [Types.ObjectId], default: [] })
  parentIds: Types.ObjectId[];

  @Prop({ type: ConsentementImage, default: null })
  consentementImage: ConsentementImage | null;
}

export const EleveSchema = SchemaFactory.createForClass(Eleve);

// Index composites pour performance + isolation multi-tenant
EleveSchema.index({ ecoleId: 1, actif: 1 });
EleveSchema.index({ ecoleId: 1, sectionId: 1 });
