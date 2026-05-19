import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Presence, PresenceDocument, SessionPresence, StatutPresence } from './presence.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { BulkPresenceDto } from './dto/bulk-presence.dto';
import { UpdatePresenceDto } from './dto/update-presence.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { TypeNotification } from '../notifications/notification.schema';
import { SectionAccessService } from '../sections/section-access.service';
import { Role } from '../common/enums/roles.enum';
import { SmsService } from '../sms/sms.service';

@Injectable()
export class PresencesService {
  constructor(
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
    @InjectModel(User.name)     private userModel: Model<UserDocument>,
    @InjectModel(Eleve.name)  private eleveModel:  Model<EleveDocument>,
    private sectionAccess: SectionAccessService,
    private notifService:  NotificationsService,
    private smsService:    SmsService,
  ) {}

  async findByClasseAndDate(
    ecoleId: string,
    date: string,
    userId: string,
    roles: string[],
    sectionId?: string,
    session?: string,
  ) {
    const allowedSectionId = await this.sectionAccess.resolveAllowed(userId, roles, ecoleId, sectionId);

    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      date: new Date(date),
    };
    if (allowedSectionId) {
      filter.sectionId = new Types.ObjectId(allowedSectionId);
    }
    if (session) {
      filter.session = session;
    }
    const presences = await this.presenceModel.find(filter).lean().exec();

    // Résoudre les emails des saisisseurs
    const userIds = [...new Set(presences.map(p => p.saisiPar))];
    const users = await this.userModel
      .find({ _id: { $in: userIds.map(id => new Types.ObjectId(id)) } })
      .select('email')
      .lean()
      .exec();
    const emailMap = new Map(users.map(u => [u._id.toString(), u.email]));

    return presences.map(p => ({
      ...p,
      saisiPar: emailMap.get(p.saisiPar) ?? p.saisiPar,
    }));
  }

  async bulkUpsert(dto: BulkPresenceDto, saisiPar: string, roles: string[] = []) {
    // ENSEIGNANT/ATSEM : vérifier qu'ils saisissent bien pour leur propre section
    const isTeacher = roles.includes(Role.ENSEIGNANT) || roles.includes(Role.ATSEM);
    if (isTeacher) {
      const allowedId = await this.sectionAccess.resolveAllowed(saisiPar, roles, dto.ecoleId);
      if (allowedId && dto.sectionId && dto.sectionId !== allowedId) {
        throw new ForbiddenException('Vous ne pouvez saisir les présences que pour votre propre classe.');
      }
    }
    const date = new Date(dto.date);
    const ecoleId = new Types.ObjectId(dto.ecoleId);

    const session = dto.session ?? SessionPresence.MATIN;
    const ops = dto.presences.map((p) => ({
      updateOne: {
        filter: { eleveId: new Types.ObjectId(p.eleveId), date, session: p.session ?? session },
        update: {
          $set: {
            ecoleId,
            eleveId: new Types.ObjectId(p.eleveId),
            date,
            session:  p.session ?? session,
            statut:   p.statut,
            note:     p.note ?? null,
            saisiPar,
          },
        },
        upsert: true,
      },
    }));

    const result = await this.presenceModel.bulkWrite(ops);

    // Notifier les parents pour chaque absence enregistrée
    const absents = dto.presences.filter(p =>
      p.statut === StatutPresence.ABSENT || p.statut === StatutPresence.JUSTIFIE
    );
    if (absents.length > 0) {
      const dateStr = new Date(dto.date).toLocaleDateString('fr-FR');
      for (const p of absents) {
        const eleve = await this.eleveModel.findById(p.eleveId).select('prenom nom parentIds ecoleId').lean().exec();
        if (!eleve?.parentIds?.length) continue;
        for (const parentId of eleve.parentIds) {
          this.notifService.create({
            ecoleId:        dto.ecoleId,
            destinataireId: parentId.toString(),
            type:           TypeNotification.ABSENCE_ENREGISTREE,
            titre:          `Absence enregistrée — ${eleve.prenom} ${eleve.nom}`,
            corps:          `Une absence a été enregistrée pour ${eleve.prenom} le ${dateStr}.`,
            ressourceId:    p.eleveId,
          }).catch(() => {});
          this.smsService.triggerAbsence(
            dto.ecoleId,
            parentId.toString(),
            eleve.prenom,
            eleve.nom,
            dateStr,
          ).catch(() => {});
        }
      }
    }

    return {
      upserted:  result.upsertedCount,
      modified:  result.modifiedCount,
      total:     dto.presences.length,
    };
  }

  async update(id: string, dto: UpdatePresenceDto, ecoleId: string) {
    const existing = await this.presenceModel.findById(id).select('ecoleId').lean().exec();
    if (!existing) throw new NotFoundException('Présence introuvable');
    if (existing.ecoleId.toString() !== ecoleId) throw new ForbiddenException('Accès refusé');
    const presence = await this.presenceModel
      .findByIdAndUpdate(id, dto, { returnDocument: 'after' })
      .lean()
      .exec();
    return presence;
  }

  async getStats(ecoleId: string, dateDebut: string, dateFin: string, eleveIds?: string[]) {
    // Si un filtre par élèves est demandé mais la liste est vide → pas de résultats possibles
    if (eleveIds !== undefined && eleveIds.length === 0) {
      return { present: 0, absent: 0, justifie: 0, cantine: 0, total: 0, dateDebut, dateFin };
    }

    const match: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      date: { $gte: new Date(dateDebut), $lte: new Date(dateFin) },
    };
    if (eleveIds && eleveIds.length > 0) {
      match.eleveId = { $in: eleveIds.map((id) => new Types.ObjectId(id)) };
    }
    const stats = await this.presenceModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$statut',
          count: { $sum: 1 },
        },
      },
    ]);

    const result: Record<string, number> = {
      [StatutPresence.PRESENT]:  0,
      [StatutPresence.ABSENT]:   0,
      [StatutPresence.JUSTIFIE]: 0,
      [StatutPresence.CANTINE]:  0,
    };
    for (const s of stats) {
      result[s._id as string] = s.count as number;
    }
    const total = Object.values(result).reduce((a, b) => a + b, 0);
    return { ...result, total, dateDebut, dateFin };
  }

  async getStatsEleves(
    ecoleId: string,
    dateDebut: string,
    dateFin: string,
    userId: string,
    roles: string[],
    session?: string,
  ) {
    const allowedSectionId = await this.sectionAccess.resolveAllowed(userId, roles, ecoleId);

    const match: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      date: { $gte: new Date(dateDebut), $lte: new Date(dateFin) },
    };
    if (allowedSectionId) {
      match.sectionId = new Types.ObjectId(allowedSectionId);
    }
    if (session) match.session = session;

    const agg = await this.presenceModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: { eleveId: '$eleveId', statut: '$statut' },
          count: { $sum: 1 },
        },
      },
    ]);

    const elevesMap = new Map<string, Record<string, number>>();
    for (const item of agg) {
      const key = (item._id.eleveId as Types.ObjectId).toString();
      if (!elevesMap.has(key)) {
        elevesMap.set(key, { present: 0, absent: 0, justifie: 0, cantine: 0, total: 0 });
      }
      const stats = elevesMap.get(key)!;
      stats[item._id.statut as string] = item.count as number;
      stats.total += item.count as number;
    }

    return Array.from(elevesMap.entries()).map(([eleveId, s]) => ({
      eleveId,
      present:    s.present,
      absent:     s.absent,
      justifie:   s.justifie,
      cantine:    s.cantine,
      total:      s.total,
      pctPresent: s.total > 0 ? Math.round(((s.present + s.justifie) / s.total) * 100) : 0,
      pctAbsent:  s.total > 0 ? Math.round((s.absent / s.total) * 100) : 0,
    }));
  }

  /** GET présences d'un enfant sur un mois donné — accès PARENT uniquement pour ses enfants */
  async findByEleveMonth(eleveId: string, annee: number, mois: number, parentId?: string) {
    if (parentId) {
      const eleve = await this.eleveModel
        .findOne({ _id: new Types.ObjectId(eleveId), parentIds: new Types.ObjectId(parentId) })
        .select('_id').lean().exec();
      if (!eleve) throw new ForbiddenException('Accès refusé à cet élève');
    }
    const debut = new Date(annee, mois - 1, 1);
    const fin   = new Date(annee, mois,     0, 23, 59, 59);
    return this.presenceModel
      .find({ eleveId: new Types.ObjectId(eleveId), date: { $gte: debut, $lte: fin } })
      .select('date session statut note')
      .sort({ date: 1, session: 1 })
      .lean()
      .exec();
  }

  async findHistorique(
    ecoleId: string,
    dateDebut: string,
    dateFin: string,
    userId: string,
    roles: string[],
    session?: string,
  ) {
    const sectionIds = await this.sectionAccess.getSectionIdsForUser(userId, roles, ecoleId);

    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      date: { $gte: new Date(dateDebut), $lte: new Date(dateFin) },
    };
    if (session) filter.session = session;

    if (sectionIds !== null) {
      if (sectionIds.length === 0) return [];
      const sectionEleves = await this.eleveModel
        .find({ sectionId: { $in: sectionIds.map((id) => new Types.ObjectId(id)) } })
        .select('_id').lean().exec();
      if (sectionEleves.length === 0) return [];
      filter.eleveId = { $in: sectionEleves.map((e) => e._id as Types.ObjectId) };
    }

    const presences = await this.presenceModel
      .find(filter)
      .sort({ date: -1, session: 1 })
      .lean()
      .exec();

    const eleveIdSet = [...new Set(presences.map((p) => p.eleveId.toString()))];
    const eleves = await this.eleveModel
      .find({ _id: { $in: eleveIdSet.map((id) => new Types.ObjectId(id)) } })
      .select('prenom nom')
      .lean()
      .exec();
    const eleveMap = new Map(eleves.map((e) => [e._id.toString(), e]));

    const userIdSet = [...new Set(presences.map((p) => p.saisiPar))];
    const users = await this.userModel
      .find({ _id: { $in: userIdSet.map((id) => new Types.ObjectId(id)) } })
      .select('email')
      .lean()
      .exec();
    const emailMap = new Map(users.map((u) => [u._id.toString(), u.email]));

    return presences.map((p) => ({
      ...p,
      prenom:   eleveMap.get(p.eleveId.toString())?.prenom ?? '—',
      nom:      eleveMap.get(p.eleveId.toString())?.nom    ?? '—',
      saisiPar: emailMap.get(p.saisiPar) ?? p.saisiPar,
    }));
  }

  async getAlertes(ecoleId: string, seuil: number, jours: number) {
    const depuis = new Date();
    depuis.setDate(depuis.getDate() - jours);
    const dateDebut = new Date(depuis.toISOString().slice(0, 10));
    const dateFin = new Date(new Date().toISOString().slice(0, 10));
    dateFin.setDate(dateFin.getDate() + 1);

    const results = await this.presenceModel.aggregate([
      {
        $match: {
          ecoleId: new Types.ObjectId(ecoleId),
          date: { $gte: dateDebut, $lte: dateFin },
          statut: 'absent',
        },
      },
      { $group: { _id: '$eleveId', absences: { $sum: 1 } } },
      { $match: { absences: { $gte: seuil } } },
      { $sort: { absences: -1 } },
    ]);

    return results.map((r) => ({
      eleveId: (r._id as Types.ObjectId).toString(),
      absences: r.absences as number,
    }));
  }
}
