import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { Presence, PresenceSchema } from '../presences/presence.schema';
import { Acquis, AcquisSchema } from '../acquis/acquis.schema';
import { Message, MessageSchema } from '../messages/message.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Eleve.name,    schema: EleveSchema },
      { name: Presence.name, schema: PresenceSchema },
      { name: Acquis.name,   schema: AcquisSchema },
      { name: Message.name,  schema: MessageSchema },
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
