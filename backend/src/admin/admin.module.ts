import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminAudit, AdminAuditSchema } from './admin-audit.schema';
import { AdminAuditService } from './admin-audit.service';
import { School, SchoolSchema } from '../schools/school.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Eleve, EleveSchema } from '../eleves/eleve.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: School.name,     schema: SchoolSchema },
      { name: User.name,       schema: UserSchema },
      { name: Eleve.name,      schema: EleveSchema },
      { name: AdminAudit.name, schema: AdminAuditSchema },
    ]),
  ],
  controllers: [AdminController],
  providers:   [AdminService, AdminAuditService],
  exports:     [AdminService, AdminAuditService],
})
export class AdminModule {}
