import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ObservationsController } from './observations.controller';
import { ObservationsService } from './observations.service';
import { Observation, ObservationSchema } from './observation.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { Section, SectionSchema } from '../sections/section.schema';
import { SectionsModule } from '../sections/sections.module';
import { CryptoModule } from '../crypto/crypto.module';
import { LogsModule } from '../logs/logs.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Observation.name, schema: ObservationSchema },
      { name: Eleve.name,       schema: EleveSchema },
      { name: Section.name,     schema: SectionSchema },
    ]),
    SectionsModule,
    CryptoModule,
    LogsModule,
  ],
  controllers: [ObservationsController],
  providers: [ObservationsService],
  exports: [ObservationsService],
})
export class CarnetNumeriqueModule {}
