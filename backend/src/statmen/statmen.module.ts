import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { School,          SchoolSchema }          from '../schools/school.schema';
import { Eleve,           EleveSchema }            from '../eleves/eleve.schema';
import { Section,         SectionSchema }          from '../sections/section.schema';
import { Presence,        PresenceSchema }         from '../presences/presence.schema';
import { Acquis,          AcquisSchema }           from '../acquis/acquis.schema';
import { User,            UserSchema }             from '../auth/user.schema';
import { TeacherProfile,  TeacherProfileSchema }  from '../teacher-profile/teacher-profile.schema';
import { Facility,        FacilitySchema }         from '../facility/facility.schema';

import { FicheSignaletiqueBuilder }    from './builders/fiche-signaletique.builder';
import { EffectifsElevesBuilder }      from './builders/effectifs-eleves.builder';
import { PersonnelEnseignantBuilder }  from './builders/personnel-enseignant.builder';
import { InventaireLocauxBuilder }     from './builders/inventaire-locaux.builder';
import { ResultatsPresencesBuilder }   from './builders/resultats-presences.builder';
import { StatmenXlsxFormatter }        from './formatters/statmen-xlsx.formatter';
import { StatmenService }              from './statmen.service';
import { StatmenController }           from './statmen.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name,         schema: SchoolSchema },
      { name: Eleve.name,          schema: EleveSchema },
      { name: Section.name,        schema: SectionSchema },
      { name: Presence.name,       schema: PresenceSchema },
      { name: Acquis.name,         schema: AcquisSchema },
      { name: User.name,           schema: UserSchema },
      { name: TeacherProfile.name, schema: TeacherProfileSchema },
      { name: Facility.name,       schema: FacilitySchema },
    ]),
  ],
  providers: [
    FicheSignaletiqueBuilder,
    EffectifsElevesBuilder,
    PersonnelEnseignantBuilder,
    InventaireLocauxBuilder,
    ResultatsPresencesBuilder,
    StatmenXlsxFormatter,
    StatmenService,
  ],
  controllers: [StatmenController],
})
export class StatmenModule {}
