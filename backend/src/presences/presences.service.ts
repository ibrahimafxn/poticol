import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Presence, PresenceDocument, StatutPresence } from './presence.schema';
import { BulkPresenceDto } from './dto/bulk-presence.dto';
import { UpdatePresenceDto } from './dto/update-presence.dto';

@Injectable()
export class PresencesService {
  constructor(
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
  ) {}

  async findByClasseAndDate(ecoleId: string, date: string, sectionId?: string) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      date: new Date(date),
    };
    if (sectionId) {
      filter.sectionId = new Types.ObjectId(sectionId);
    }
    return this.presenceModel.find(filter).lean().exec();
  }

  async bulkUpsert(dto: BulkPresenceDto, saisiPar: string) {
    const date = new Date(dto.date);
    const ecoleId = new Types.ObjectId(dto.ecoleId);

    const ops = dto.presences.map((p) => ({
      updateOne: {
        filter: { eleveId: new Types.ObjectId(p.eleveId), date },
        update: {
          $set: {
            ecoleId,
            eleveId: new Types.ObjectId(p.eleveId),
            date,
            statut:   p.statut,
            note:     p.note ?? null,
            saisiPar,
          },
        },
        upsert: true,
      },
    }));

    const result = await this.presenceModel.bulkWrite(ops);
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
}
