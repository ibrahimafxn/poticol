import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WebPushSubscriptionDocument = HydratedDocument<WebPushSubscription>;

@Schema({ timestamps: true, collection: 'web_push_subscriptions' })
export class WebPushSubscription {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  ecoleId: Types.ObjectId | null;

  @Prop({ required: true, unique: true })
  endpoint: string;

  @Prop({ required: true })
  p256dh: string;

  @Prop({ required: true })
  auth: string;

  @Prop({ default: 'web' })
  platform: string;

  @Prop({ type: String, default: null })
  deviceLabel: string | null;

  @Prop({ type: String, default: null })
  userAgent: string | null;

  @Prop({ default: true, index: true })
  active: boolean;

  @Prop({ default: 'granted' })
  permission: string;

  @Prop({ default: () => new Date() })
  lastSeenAt: Date;

  @Prop({ type: Date, default: null })
  disabledAt: Date | null;

  @Prop({ type: String, default: null })
  disabledReason: string | null;
}

export const WebPushSubscriptionSchema =
  SchemaFactory.createForClass(WebPushSubscription);

WebPushSubscriptionSchema.index({ userId: 1, active: 1, lastSeenAt: -1 });
WebPushSubscriptionSchema.index({ ecoleId: 1, active: 1 });
