import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeacherProfile, TeacherProfileSchema } from './teacher-profile.schema';
import { TeacherProfileService } from './teacher-profile.service';
import { TeacherProfileController } from './teacher-profile.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TeacherProfile.name, schema: TeacherProfileSchema },
    ]),
  ],
  providers: [TeacherProfileService],
  controllers: [TeacherProfileController],
  exports: [TeacherProfileService],
})
export class TeacherProfileModule {}
