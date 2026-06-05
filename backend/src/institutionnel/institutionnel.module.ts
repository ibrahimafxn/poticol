import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../auth/user.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';
import { School, SchoolSchema } from '../schools/school.schema';
import { InstitutionnelController } from './institutionnel.controller';
import { InstitutionnelService } from './institutionnel.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name, schema: SchoolSchema },
      { name: Eleve.name, schema: EleveSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [InstitutionnelController],
  providers: [InstitutionnelService],
  exports: [InstitutionnelService],
})
export class InstitutionnelModule {}
