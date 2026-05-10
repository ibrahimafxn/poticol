import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PresencesService } from './presences.service';
import { PresencesController } from './presences.controller';
import { Presence, PresenceSchema } from './presence.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { NotificationsModule } from '../notifications/notifications.module';
// Section model maintenant via SectionsModule
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Presence.name, schema: PresenceSchema },
      { name: User.name,     schema: UserSchema },
      { name: Eleve.name,    schema: EleveSchema },
    ]),
    NotificationsModule,
    SectionsModule,
  ],
  providers: [PresencesService],
  controllers: [PresencesController],
  exports: [PresencesService],
})
export class PresencesModule {}
