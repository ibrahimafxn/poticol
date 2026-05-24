import { Module } from '@nestjs/common';
import { ParentController } from './parent.controller';
import { ParentService } from './parent.service';
import { AcquisModule } from '../acquis/acquis.module';
import { ElevesModule } from '../eleves/eleves.module';
import { FamilleModule } from '../famille/famille.module';
import { PresencesModule } from '../presences/presences.module';
import { AgendaModule } from '../agenda/agenda.module';
import { GalerieModule } from '../galerie/galerie.module';
import { MessagesModule } from '../messages/messages.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { VieQuotidienneModule } from '../vie-quotidienne/vie-quotidienne.module';

@Module({
  imports: [
    ElevesModule,
    AcquisModule,
    FamilleModule,
    PresencesModule,
    AgendaModule,
    GalerieModule,
    MessagesModule,
    NotificationsModule,
    VieQuotidienneModule,
  ],
  providers: [ParentService],
  controllers: [ParentController],
})
export class ParentModule {}
