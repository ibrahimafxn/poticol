import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EvaluationsService } from './evaluations.service';
import { EvaluationsController } from './evaluations.controller';
import { Evaluation, EvaluationSchema } from './evaluation.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Evaluation.name, schema: EvaluationSchema },
      { name: Eleve.name,      schema: EleveSchema },
    ]),
  ],
  providers:   [EvaluationsService],
  controllers: [EvaluationsController],
  exports:     [EvaluationsService],
})
export class EvaluationsModule {}
