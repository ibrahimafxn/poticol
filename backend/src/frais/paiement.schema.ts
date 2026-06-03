import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PaiementDocument = HydratedDocument<Paiement>;

export type ModePaiement = 'ESPECES' | 'MOBILE_MONEY' | 'VIREMENT' | 'CHEQUE';

@Schema({
  timestamps: { createdAt: 'date', updatedAt: false },
  collection: 'paiements',
})
export class Paiement {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  ecoleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Frais', index: true })
  fraisId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  eleveId: Types.ObjectId;

  @Prop({ required: true, min: 1 })
  montant: number;

  @Prop({
    required: true,
    enum: ['ESPECES', 'MOBILE_MONEY', 'VIREMENT', 'CHEQUE'],
  })
  modePaiement: ModePaiement;

  @Prop({ type: String, default: null })
  reference: string | null;

  @Prop({ required: true })
  saisiPar: string; // userId

  @Prop({ required: true, unique: true })
  numeroRecu: string; // ECO-2026-00001

  date: Date;
}

export const PaiementSchema = SchemaFactory.createForClass(Paiement);
PaiementSchema.index({ ecoleId: 1, date: -1 });
