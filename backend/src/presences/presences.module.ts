import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PresencesService } from './presences.service';
import { PresencesController } from './presences.controller';
import { Presence, PresenceSchema } from './presence.schema';
import { User, UserSchema } from '../auth/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Presence.name, schema: PresenceSchema },
      { name: User.name,     schema: UserSchema },
    ]),
  ],
  providers: [PresencesService],
  controllers: [PresencesController],
  exports: [PresencesService],
})
export class PresencesModule {}
