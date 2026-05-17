import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EcoleProgramme, EcoleProgrammeSchema } from './ecole-programme.schema';
import { ReferentielCiService } from './referentiel-ci.service';
import { ReferentielCiController } from './referentiel-ci.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EcoleProgramme.name, schema: EcoleProgrammeSchema },
    ]),
    AuthModule,
  ],
  providers: [ReferentielCiService],
  controllers: [ReferentielCiController],
  exports: [ReferentielCiService],
})
export class ReferentielCiModule {}
