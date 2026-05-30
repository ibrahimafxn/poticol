import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LogsService } from './logs.service';
import { LogsController } from './logs.controller';
import { JournalAcces, JournalAccesSchema } from './journal-acces.schema';
import { AdminAudit, AdminAuditSchema } from '../admin/admin-audit.schema';
import { AdminModule } from '../admin/admin.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JournalAcces.name, schema: JournalAccesSchema },
      { name: AdminAudit.name, schema: AdminAuditSchema },
    ]),
    AdminModule,
  ],
  providers: [LogsService],
  controllers: [LogsController],
  exports: [LogsService],
})
export class LogsModule {}
