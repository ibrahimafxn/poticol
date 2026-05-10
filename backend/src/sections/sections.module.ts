import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SectionsService } from './sections.service';
import { SectionsController } from './sections.controller';
import { SectionAccessService } from './section-access.service';
import { Section, SectionSchema } from './section.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Section.name, schema: SectionSchema },
      { name: Eleve.name,   schema: EleveSchema },
    ]),
  ],
  controllers: [SectionsController],
  providers: [SectionsService, SectionAccessService],
  exports: [SectionsService, SectionAccessService],
})
export class SectionsModule {}
