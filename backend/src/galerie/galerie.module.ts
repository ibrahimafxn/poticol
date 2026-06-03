import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GaleriePhoto, GaleriePhotoSchema } from './galerie-photo.schema';
import { GalerieService } from './galerie.service';
import {
  GalerieController,
  GaleriePartagePublicController,
} from './galerie.controller';
import { UploadModule } from '../upload/upload.module';
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GaleriePhoto.name, schema: GaleriePhotoSchema },
    ]),
    UploadModule,
    SectionsModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        secret: cfg.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
  ],
  providers: [GalerieService],
  controllers: [GalerieController, GaleriePartagePublicController],
  exports: [GalerieService],
})
export class GalerieModule {}
