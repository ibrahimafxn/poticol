import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AcquisService } from './acquis.service';
import { AcquisController } from './acquis.controller';
import { Acquis, AcquisSchema } from './acquis.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Acquis.name, schema: AcquisSchema },
      { name: Eleve.name,  schema: EleveSchema },
    ]),
  ],
  providers: [AcquisService],
  controllers: [AcquisController],
  exports: [AcquisService],
})
export class AcquisModule {}
