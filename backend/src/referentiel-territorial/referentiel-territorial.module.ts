import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Drena, DrenaSchema } from './drena.schema';
import { Iepp, IeppSchema } from './iepp.schema';
import { ReferentielTerritorialService } from './referentiel-territorial.service';
import { ReferentielTerritorialController } from './referentiel-territorial.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Drena.name, schema: DrenaSchema },
      { name: Iepp.name,  schema: IeppSchema },
    ]),
  ],
  controllers: [ReferentielTerritorialController],
  providers:   [ReferentielTerritorialService],
  exports:     [ReferentielTerritorialService],
})
export class ReferentielTerritorialModule {}
