import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

export type StatutPaiement = 'pending' | 'success' | 'failed' | 'cancelled';

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
  @Prop({ required: true, index: true })
  ecoleId: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Subscription' })
  subscriptionId: Types.ObjectId;

  @Prop({ type: String, default: null, index: true })
  cinetpayTransId: string | null;

  @Prop({
    required: true,
    enum: ['pending', 'success', 'failed', 'cancelled'],
    default: 'pending',
  })
  statut: StatutPaiement;

  @Prop({ required: true })
  montant: number;

  @Prop({ default: 'XOF' })
  devise: string;

  @Prop({ type: Object, default: null })
  webhookPayload: Record<string, unknown> | null;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
