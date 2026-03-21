import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AcquisService } from './acquis.service';
import { AcquisController } from './acquis.controller';
import { Acquis, AcquisSchema } from './acquis.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Acquis.name, schema: AcquisSchema }]),
  ],
  providers: [AcquisService],
  controllers: [AcquisController],
  exports: [AcquisService],
})
export class AcquisModule {}
