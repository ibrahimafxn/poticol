import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JournalAcces, JournalAccesDocument, ActionLog } from './journal-acces.schema';

export interface AuditContext {
  userId: string;
  ecoleId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class LogsService {
  constructor(
    @InjectModel(JournalAcces.name)
    private journalModel: Model<JournalAccesDocument>,
  ) {}

  async log(action: ActionLog, ressource: string, ctx: AuditContext): Promise<void> {
    let ecoleObjectId: Types.ObjectId;
    try {
      ecoleObjectId = new Types.ObjectId(ctx.ecoleId);
    } catch {
      // ecoleId non disponible dans le contexte — on ignore ce log
      return;
    }
    await this.journalModel.create({
      ecoleId:       ecoleObjectId,
      userId:        ctx.userId,
      action,
      ressource,
      ipAddress:     ctx.ipAddress ?? null,
      userAgent:     ctx.userAgent ?? null,
      alerteGeneree: false,
    });
  }

  async findByEcole(
    ecoleId: string,
    page = 1,
    limit = 50,
  ) {
    const filter = { ecoleId: new Types.ObjectId(ecoleId) };
    const [items, total] = await Promise.all([
      this.journalModel
        .find(filter)
        .sort({ timestamp: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.journalModel.countDocuments(filter).exec(),
    ]);
    return { items, total, page, limit };
  }

  async findByUser(
    ecoleId: string,
    userId: string,
    page = 1,
    limit = 50,
  ) {
    const filter = { ecoleId: new Types.ObjectId(ecoleId), userId };
    const [items, total] = await Promise.all([
      this.journalModel
        .find(filter)
        .sort({ timestamp: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.journalModel.countDocuments(filter).exec(),
    ]);
    return { items, total, page, limit };
  }
}
