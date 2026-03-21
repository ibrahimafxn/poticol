import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Appreciation, AppreciationSchema } from './appreciation.schema';
import { AppreciationsService } from './appreciations.service';
import { AppreciationsController } from './appreciations.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Appreciation.name, schema: AppreciationSchema }]),
  ],
  providers: [AppreciationsService],
  controllers: [AppreciationsController],
  exports: [AppreciationsService],
})
export class AppreciationsModule {}
