import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeacherProfile, TeacherProfileSchema } from './teacher-profile.schema';
import { TeacherProfileService } from './teacher-profile.service';
import { TeacherProfileController } from './teacher-profile.controller';
import { User, UserSchema } from '../auth/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TeacherProfile.name, schema: TeacherProfileSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  providers: [TeacherProfileService],
  controllers: [TeacherProfileController],
  exports: [TeacherProfileService],
})
export class TeacherProfileModule {}
