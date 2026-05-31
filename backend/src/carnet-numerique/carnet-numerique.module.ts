import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ObservationsController } from './observations.controller';
import { ObservationsService } from './observations.service';
import { CarnetService } from './carnet.service';
import { CarnetPdfService } from './carnet-pdf.service';
import { Observation, ObservationSchema } from './observation.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { Section, SectionSchema } from '../sections/section.schema';
import { School, SchoolSchema } from '../schools/school.schema';
import { SectionsModule } from '../sections/sections.module';
import { CryptoModule } from '../crypto/crypto.module';
import { LogsModule } from '../logs/logs.module';
import { AcquisModule } from '../acquis/acquis.module';
import { EvaluationsModule } from '../evaluations/evaluations.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Observation.name, schema: ObservationSchema },
      { name: Eleve.name,       schema: EleveSchema },
      { name: Section.name,     schema: SectionSchema },
      { name: School.name,      schema: SchoolSchema },
    ]),
    SectionsModule,
    CryptoModule,
    LogsModule,
    AcquisModule,
    EvaluationsModule,
  ],
  controllers: [ObservationsController],
  providers: [ObservationsService, CarnetService, CarnetPdfService],
  exports: [ObservationsService, CarnetService],
})
export class CarnetNumeriqueModule {}
