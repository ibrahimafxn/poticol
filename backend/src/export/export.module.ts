import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { CryptoModule } from '../crypto/crypto.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Eleve.name, schema: EleveSchema }]),
    CryptoModule,
  ],
  providers: [ExportService],
  controllers: [ExportController],
})
export class ExportModule {}
