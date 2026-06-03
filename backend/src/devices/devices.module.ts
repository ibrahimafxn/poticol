import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PushToken, PushTokenSchema } from './push-token.schema';
import { DevicesService } from './devices.service';
import { DevicesController } from './devices.controller';
import { FcmService } from './fcm.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PushToken.name, schema: PushTokenSchema },
    ]),
  ],
  controllers: [DevicesController],
  providers: [DevicesService, FcmService],
  exports: [DevicesService, FcmService],
})
export class DevicesModule {}
