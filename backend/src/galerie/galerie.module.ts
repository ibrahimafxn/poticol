import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GaleriePhoto, GaleriePhotoSchema } from './galerie-photo.schema';
import { GalerieService } from './galerie.service';
import { GalerieController } from './galerie.controller';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: GaleriePhoto.name, schema: GaleriePhotoSchema }]),
    UploadModule,
  ],
  providers: [GalerieService],
  controllers: [GalerieController],
  exports: [GalerieService],
})
export class GalerieModule {}
