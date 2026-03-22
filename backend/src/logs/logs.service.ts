import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JournalAcces, JournalAccesDocument, ActionLog } from './journal-acces.schema';

export interface AuditContext {
  userId: string;
  userEmail?: string;
  ecoleId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuditContextFull {
  userId: string;
  userEmail?: string;
  ecoleId: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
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
      userEmail:     ctx.userEmail ?? null,
      action,
      ressource,
      ipAddress:     ctx.ipAddress ?? null,
      userAgent:     ctx.userAgent ?? null,
      alerteGeneree: false,
    });
  }

  async logAudit(
    action: ActionLog,
    ressource: string,
    ctx: AuditContextFull,
  ): Promise<void> {
    let ecoleObjectId: Types.ObjectId;
    try {
      ecoleObjectId = new Types.ObjectId(ctx.ecoleId);
    } catch {
      return;
    }
    await this.journalModel.create({
      ecoleId:       ecoleObjectId,
      userId:        ctx.userId,
      userEmail:     ctx.userEmail ?? null,
      action,
      ressource,
      resourceId:    ctx.resourceId ?? null,
      details:       ctx.details ?? null,
      ipAddress:     ctx.ipAddress ?? null,
      userAgent:     ctx.userAgent ?? null,
      alerteGeneree: false,
    });
  }

  async findAll(
    ecoleId: string,
    filters: {
      action?: string;
      userId?: string;
      from?: Date;
      to?: Date;
      page?: number;
      limit?: number;
    } = {},
  ) {
    const { action, userId, from, to, page = 1, limit = 50 } = filters;

    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
    };

    if (action) {
      filter.action = action;
    }
    if (userId) {
      filter.userId = userId;
    }
    if (from || to) {
      const tsFilter: { $gte?: Date; $lte?: Date } = {};
      if (from) tsFilter.$gte = from;
      if (to)   tsFilter.$lte = to;
      filter['timestamp'] = tsFilter;
    }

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