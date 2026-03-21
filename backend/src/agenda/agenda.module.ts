import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AgendaService } from './agenda.service';
import { AgendaController } from './agenda.controller';
import { Evenement, EvenementSchema } from './evenement.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Evenement.name, schema: EvenementSchema }]),
  ],
  controllers: [AgendaController],
  providers: [AgendaService],
  exports: [AgendaService],
})
export class AgendaModule {}
