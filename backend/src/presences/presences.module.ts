import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PresencesService } from './presences.service';
import { PresencesController } from './presences.controller';
import { Presence, PresenceSchema } from './presence.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Presence.name, schema: PresenceSchema }]),
  ],
  providers: [PresencesService],
  controllers: [PresencesController],
  exports: [PresencesService],
})
export class PresencesModule {}
