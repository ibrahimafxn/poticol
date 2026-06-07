import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PushDeliveryLogDocument = HydratedDocument<PushDeliveryLog>;

@Schema({
  timestamps: { createdAt: 'createdAt', updatedAt: false },
  collection: 'push_delivery_logs',
})
export class PushDeliveryLog {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  ecoleId: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  subscriptionId: Types.ObjectId | null;

  @Prop({ required: true })
  provider: string;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true })
  priority: string;

  @Prop({ type: String, default: null, index: true })
  eventId: string | null;

  @Prop({ required: true })
  status: string;

  @Prop({ type: String, default: null })
  errorCode: string | null;

  @Prop({ type: String, default: null })
  errorMessage: string | null;
}

export const PushDeliveryLogSchema =
  SchemaFactory.createForClass(PushDeliveryLog);

PushDeliveryLogSchema.index({ userId: 1, createdAt: -1 });
PushDeliveryLogSchema.index({ eventId: 1, provider: 1 });
