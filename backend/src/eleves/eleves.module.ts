import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ElevesService } from './eleves.service';
import { ElevesController } from './eleves.controller';
import { Eleve, EleveSchema } from './eleve.schema';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Eleve.name, schema: EleveSchema }]),
    UploadModule,
  ],
  providers: [ElevesService],
  controllers: [ElevesController],
  exports: [ElevesService],
})
export class ElevesModule {}
