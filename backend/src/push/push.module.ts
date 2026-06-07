import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PushController } from './push.controller';
import { PushService } from './push.service';
import {
  WebPushSubscription,
  WebPushSubscriptionSchema,
} from './push-subscription.schema';
import {
  PushDeliveryLog,
  PushDeliveryLogSchema,
} from './push-delivery-log.schema';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: WebPushSubscription.name, schema: WebPushSubscriptionSchema },
      { name: PushDeliveryLog.name, schema: PushDeliveryLogSchema },
    ]),
  ],
  controllers: [PushController],
  providers: [PushService],
  exports: [PushService],
})
export class PushModule {}
