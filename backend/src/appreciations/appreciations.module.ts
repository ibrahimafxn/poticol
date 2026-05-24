import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Appreciation, AppreciationSchema } from './appreciation.schema';
import { AppreciationsService } from './appreciations.service';
import { AppreciationsController } from './appreciations.controller';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Appreciation.name, schema: AppreciationSchema },
      { name: Eleve.name,        schema: EleveSchema },
    ]),
    SectionsModule,
  ],
  providers: [AppreciationsService],
  controllers: [AppreciationsController],
  exports: [AppreciationsService],
})
export class AppreciationsModule {}
