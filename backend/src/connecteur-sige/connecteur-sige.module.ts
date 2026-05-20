import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConnecteurSigeService } from './connecteur-sige.service';
import { ConnecteurSigeController } from './connecteur-sige.controller';
import { School, SchoolSchema } from '../schools/school.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { Section, SectionSchema } from '../sections/section.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Evaluation, EvaluationSchema } from '../evaluations/evaluation.schema';
import { Frais, FraisSchema } from '../frais/frais.schema';
import { AdminModule } from '../admin/admin.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name,     schema: SchoolSchema     },
      { name: Eleve.name,      schema: EleveSchema      },
      { name: Section.name,    schema: SectionSchema    },
      { name: User.name,       schema: UserSchema       },
      { name: Evaluation.name, schema: EvaluationSchema },
      { name: Frais.name,      schema: FraisSchema      },
    ]),
    AdminModule,
  ],
  controllers: [ConnecteurSigeController],
  providers:   [ConnecteurSigeService],
})
export class ConnecteurSigeModule {}
