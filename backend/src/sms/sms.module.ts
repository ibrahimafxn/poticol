import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bull';
import { SmsLog, SmsLogSchema } from './sms-log.schema';
import { SmsSettings, SmsSettingsSchema } from './sms-settings.schema';
import { SmsService, SMS_QUEUE } from './sms.service';
import { SmsProcessor } from './sms.processor';
import { SmsController } from './sms.controller';
import { User, UserSchema } from '../auth/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SmsLog.name,      schema: SmsLogSchema },
      { name: SmsSettings.name, schema: SmsSettingsSchema },
      { name: User.name,        schema: UserSchema },
    ]),
    BullModule.registerQueue({ name: SMS_QUEUE }),
  ],
  providers: [SmsService, SmsProcessor],
  controllers: [SmsController],
  exports: [SmsService],
})
export class SmsModule {}
