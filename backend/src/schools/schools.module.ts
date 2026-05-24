import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SchoolsService } from './schools.service';
import { SchoolsController, SchoolsPublicController } from './schools.controller';
import { School, SchoolSchema } from './school.schema';
import { User, UserSchema } from '../auth/user.schema';
import { MailModule } from '../mail/mail.module';
import { AdminModule } from '../admin/admin.module';
import { ReferentielTerritorialModule } from '../referentiel-territorial/referentiel-territorial.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name, schema: SchoolSchema },
      { name: User.name,   schema: UserSchema },
    ]),
    MailModule,
    AdminModule,
    ReferentielTerritorialModule,
    UploadModule,
  ],
  controllers: [SchoolsPublicController, SchoolsController],
  providers:   [SchoolsService],
  exports:     [SchoolsService],
})
export class SchoolsModule {}
