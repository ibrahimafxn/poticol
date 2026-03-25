import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CompetenceRef, CompetenceRefSchema } from './competence-ref.schema';
import { ReferentielService } from './referentiel.service';
import { ReferentielController } from './referentiel.controller';
import { AcquisModule } from '../acquis/acquis.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: CompetenceRef.name, schema: CompetenceRefSchema }]),
    AcquisModule,
    UploadModule,
  ],
  providers: [ReferentielService],
  controllers: [ReferentielController],
})
export class ReferentielModule {}
