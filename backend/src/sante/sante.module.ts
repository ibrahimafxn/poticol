import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SanteService } from './sante.service';
import { SanteController } from './sante.controller';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { CryptoModule } from '../crypto/crypto.module';
import { LogsModule } from '../logs/logs.module';
import { SectionsModule } from '../sections/sections.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Eleve.name, schema: EleveSchema }]),
    CryptoModule,
    LogsModule,
    SectionsModule,
  ],
  providers: [SanteService],
  controllers: [SanteController],
})
export class SanteModule {}
