import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VieQuotidienneService } from './vie-quotidienne.service';
import { VieQuotidienneController } from './vie-quotidienne.controller';
import { VieQuotidienne, VieQuotidienneSchema } from './vie-quotidienne.schema';
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VieQuotidienne.name, schema: VieQuotidienneSchema },
    ]),
    SectionsModule,
  ],
  providers:   [VieQuotidienneService],
  controllers: [VieQuotidienneController],
  exports:     [VieQuotidienneService],
})
export class VieQuotidienneModule {}
