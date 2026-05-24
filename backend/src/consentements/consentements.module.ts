import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConsentsService } from './consentements.service';
import { ConsentsController } from './consentements.controller';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { UploadModule } from '../upload/upload.module';
import { LogsModule } from '../logs/logs.module';
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Eleve.name, schema: EleveSchema }]),
    UploadModule,
    LogsModule,
    SectionsModule,
  ],
  providers: [ConsentsService],
  controllers: [ConsentsController],
})
export class ConsentsModule {}
