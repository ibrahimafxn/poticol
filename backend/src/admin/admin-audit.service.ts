import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AdminAudit, AdminAuditDocument } from './admin-audit.schema';

export interface AuditEntryInput {
  actorEmail: string;
  actorId: string;
  actorRoles?: string[];
  action: string;
  targetId?: string | null;
  targetLabel?: string | null;
  metadata?: Record<string, unknown>;
  ip?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class AdminAuditService {
  constructor(
    @InjectModel(AdminAudit.name) private readonly model: Model<AdminAuditDocument>,
  ) {}

  /**
   * Enregistre une entrée d'audit. Ne lève jamais : un échec d'écriture
   * d'audit ne doit pas bloquer l'action métier, mais doit apparaître
   * dans les logs serveur pour investigation.
   */
  async log(entry: AuditEntryInput): Promise<void> {
    try {
      await this.model.create({
        actorEmail:  entry.actorEmail,
        actorId:     entry.actorId,
        actorRoles:  entry.actorRoles ?? [],
        action:      entry.action,
        targetId:    entry.targetId ?? null,
        targetLabel: entry.targetLabel ?? null,
        metadata:    entry.metadata ?? {},
        ip:          entry.ip ?? null,
        userAgent:   entry.userAgent ?? null,
      });
    } catch (err) {
      console.error('[AdminAuditService] échec écriture audit :', err);
    }
  }

  /**
   * Lecture paginée pour la console concepteur. Filtres facultatifs :
   * action prefix (ex : "SCHOOL."), email acteur, targetId.
   */
  async list(opts: {
    page?: number;
    pageSize?: number;
    action?: string;
    actorEmail?: string;
    targetId?: string;
  } = {}) {
    const page     = Math.max(1, opts.page ?? 1);
    const pageSize = Math.min(200, Math.max(1, opts.pageSize ?? 50));
    const filter: Record<string, unknown> = {};
    if (opts.action)     filter.action     = { $regex: '^' + this.escapeRegex(opts.action) };
    if (opts.actorEmail) filter.actorEmail = opts.actorEmail.toLowerCase();
    if (opts.targetId)   filter.targetId   = opts.targetId;

    const [items, total] = await Promise.all([
      this.model.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean()
        .exec(),
      this.model.countDocuments(filter),
    ]);
    return { items, total, page, pageSize };
  }

  private escapeRegex(input: string): string {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
