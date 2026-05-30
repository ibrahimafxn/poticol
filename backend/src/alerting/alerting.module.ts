import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AlertingService } from './alerting.service';
import { AlertingController } from './alerting.controller';
import { School, SchoolSchema } from '../schools/school.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Evaluation, EvaluationSchema } from '../evaluations/evaluation.schema';
import { Frais, FraisSchema } from '../frais/frais.schema';
import { Presence, PresenceSchema } from '../presences/presence.schema';
import { AlerteTraitement, AlerteTraitementSchema } from './alerte-traitement.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name,           schema: SchoolSchema           },
      { name: Eleve.name,            schema: EleveSchema            },
      { name: User.name,             schema: UserSchema             },
      { name: Evaluation.name,       schema: EvaluationSchema       },
      { name: Frais.name,            schema: FraisSchema            },
      { name: Presence.name,         schema: PresenceSchema         },
      { name: AlerteTraitement.name, schema: AlerteTraitementSchema },
    ]),
  ],
  controllers: [AlertingController],
  providers:   [AlertingService],
})
export class AlertingModule {}
