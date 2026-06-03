import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Animation, AnimationSchema } from './animation.schema';
import { AnimationsService } from './animations.service';
import { AnimationsController } from './animations.controller';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Animation.name, schema: AnimationSchema },
    ]),
    UploadModule,
  ],
  providers: [AnimationsService],
  controllers: [AnimationsController],
  exports: [AnimationsService],
})
export class AnimationsModule {}
