import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { School, SchoolSchema } from '../schools/school.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { Section, SectionSchema } from '../sections/section.schema';
import { User, UserSchema } from '../auth/user.schema';
import { AuthModule } from '../auth/auth.module';
import { PilotageTerritorialService } from './pilotage-territorial.service';
import { PilotageTerritorialController } from './pilotage-territorial.controller';
import { RapportTerritorialXlsxFormatter } from './rapport-territorial-xlsx.formatter';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name, schema: SchoolSchema },
      { name: Eleve.name, schema: EleveSchema },
      { name: Section.name, schema: SectionSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AuthModule,
  ],
  providers: [PilotageTerritorialService, RapportTerritorialXlsxFormatter],
  controllers: [PilotageTerritorialController],
  exports: [PilotageTerritorialService],
})
export class PilotageTerritorialModule {}
