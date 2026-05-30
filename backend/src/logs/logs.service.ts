import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JournalAcces, JournalAccesDocument, ActionLog } from './journal-acces.schema';
import { AdminAudit, AdminAuditDocument } from '../admin/admin-audit.schema';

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
    @InjectModel(AdminAudit.name)
    private adminAuditModel: Model<AdminAuditDocument>,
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

  async exportDisi(filters: {
    ecoleId?: string;
    action?: string;
    from?: Date;
    to?: Date;
    limit?: number;
  } = {}) {
    const limit = Math.min(Math.max(filters.limit ?? 5000, 1), 20_000);
    const timestamp: { $gte?: Date; $lte?: Date } = {};
    if (filters.from) timestamp.$gte = filters.from;
    if (filters.to) timestamp.$lte = filters.to;

    const journalFilter: Record<string, unknown> = {};
    if (filters.ecoleId) journalFilter.ecoleId = new Types.ObjectId(filters.ecoleId);
    if (filters.action) journalFilter.action = filters.action;
    if (filters.from || filters.to) journalFilter.timestamp = timestamp;

    const adminFilter: Record<string, unknown> = {};
    if (filters.action) adminFilter.action = { $regex: '^' + this.escapeRegex(filters.action) };
    if (filters.from || filters.to) adminFilter.createdAt = timestamp;

    const [journal, admin] = await Promise.all([
      this.journalModel.find(journalFilter).sort({ timestamp: -1 }).limit(limit).lean().exec(),
      this.adminAuditModel.find(adminFilter).sort({ createdAt: -1 }).limit(limit).lean().exec(),
    ]);

    const journalItems = journal.map((item) => ({
      source: 'journal_acces',
      horodatage: item.timestamp,
      acteurId: item.userId,
      acteurEmail: item.userEmail,
      roles: [],
      action: item.action,
      ecoleId: item.ecoleId?.toString?.() ?? null,
      ressource: item.ressource,
      resourceId: item.resourceId ?? null,
      details: item.details ?? null,
      ip: item.ipAddress ?? null,
      userAgent: item.userAgent ?? null,
    }));

    const adminItems = admin.map((item) => {
      const withTimestamps = item as typeof item & { createdAt?: Date };
      return {
        source: 'admin_audit',
        horodatage: withTimestamps.createdAt ?? new Date(0),
        acteurId: item.actorId,
        acteurEmail: item.actorEmail,
        roles: item.actorRoles ?? [],
        action: item.action,
        ecoleId: null,
        ressource: item.targetLabel,
        resourceId: item.targetId ?? null,
        details: JSON.stringify(item.metadata ?? {}),
        ip: item.ip ?? null,
        userAgent: item.userAgent ?? null,
      };
    });

    const items = [...journalItems, ...adminItems]
      .sort((a, b) => new Date(b.horodatage as Date).getTime() - new Date(a.horodatage as Date).getTime())
      .slice(0, limit);

    return {
      meta: {
        format: 'DONISO-DISI-AUDIT-v1',
        generatedAt: new Date().toISOString(),
        filters: {
          ecoleId: filters.ecoleId ?? null,
          action: filters.action ?? null,
          from: filters.from?.toISOString() ?? null,
          to: filters.to?.toISOString() ?? null,
          limit,
        },
        total: items.length,
      },
      items,
    };
  }

  toDisiCsv(payload: Awaited<ReturnType<LogsService['exportDisi']>>): string {
    const headers = [
      'source', 'horodatage', 'acteurId', 'acteurEmail', 'roles', 'action',
      'ecoleId', 'ressource', 'resourceId', 'details', 'ip', 'userAgent',
    ];
    const escape = (v: unknown): string => {
      const value = Array.isArray(v) ? v.join('|') : v;
      const s = value === null || value === undefined ? '' : String(value);
      return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return '﻿' + [
      headers.join(';'),
      ...payload.items.map((row) => headers.map((h) => escape((row as Record<string, unknown>)[h])).join(';')),
    ].join('\n');
  }

  private escapeRegex(input: string): string {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
