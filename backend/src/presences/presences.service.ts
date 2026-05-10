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

@Injectable()
export class PresencesService {
  constructor(
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
    @InjectModel(User.name)     private userModel: Model<UserDocument>,
    @InjectModel(Eleve.name)  private eleveModel:  Model<EleveDocument>,
    private sectionAccess: SectionAccessService,
    private notifService:  NotificationsService,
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
        }
      }
    }

    return {
      upserted:  result.upsertedCount,
      modified:  result.modifiedCount,
      total:     dto.presences.length,
    };
  }

  async update(id: string, dto: UpdatePresenceDto) {
    const presence = await this.presenceModel
      .findByIdAndUpdate(id, dto, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!presence) throw new NotFoundException('Présence introuvable');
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

  /** GET présences d'un enfant sur un mois donné — accès PARENT */
  async findByEleveMonth(eleveId: string, annee: number, mois: number) {
    const debut = new Date(annee, mois - 1, 1);
    const fin   = new Date(annee, mois,     0, 23, 59, 59);
    return this.presenceModel
      .find({ eleveId: new Types.ObjectId(eleveId), date: { $gte: debut, $lte: fin } })
      .select('date session statut note')
      .sort({ date: 1, session: 1 })
      .lean()
      .exec();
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
