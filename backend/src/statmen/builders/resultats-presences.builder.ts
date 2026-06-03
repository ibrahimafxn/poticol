import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Presence,
  PresenceDocument,
  StatutPresence,
} from '../../presences/presence.schema';
import { Acquis, AcquisDocument } from '../../acquis/acquis.schema';
import { Section, SectionDocument } from '../../sections/section.schema';

export interface StatsPresenceSection {
  sectionNom: string;
  niveau: string;
  totalSaisies: number;
  tauxPresence: number;
  tauxAbsence: number;
}

export interface StatsAcquis {
  domaine: string;
  acquis: number;
  enCours: number;
  nonEvalue: number;
  tauxAcquisition: number;
}

export interface ResultatsPresences {
  presencesParSection: StatsPresenceSection[];
  tauxPresenceGlobal: number;
  acquisParDomaine: StatsAcquis[];
  periodeDebut: string;
  periodeFin: string;
}

@Injectable()
export class ResultatsPresencesBuilder {
  constructor(
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
    @InjectModel(Acquis.name) private acquisModel: Model<AcquisDocument>,
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
  ) {}

  async build(ecoleId: string, anneeScol: string): Promise<ResultatsPresences> {
    // Déduire les dates de début/fin depuis l'année scolaire (ex: "2025-2026")
    const [debutAnnee, finAnnee] = anneeScol.split('-').map(Number);
    const periodeDebut = `${debutAnnee}-09-01`;
    const periodeFin = `${finAnnee}-07-31`;

    const sections = await this.sectionModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), anneeScol, active: true })
      .select('nom niveau')
      .lean()
      .exec();

    // Présences par section via agrégation
    const presencesParSection: StatsPresenceSection[] = await Promise.all(
      sections.map(async (section) => {
        const agg = await this.presenceModel.aggregate([
          {
            $match: {
              ecoleId: new Types.ObjectId(ecoleId),
              sectionId: section._id,
              date: {
                $gte: new Date(periodeDebut),
                $lte: new Date(periodeFin),
              },
            },
          },
          {
            $group: {
              _id: '$statut',
              count: { $sum: 1 },
            },
          },
        ]);

        const counts: Record<string, number> = {};
        for (const row of agg) counts[row._id as string] = row.count as number;

        const present =
          (counts[StatutPresence.PRESENT] ?? 0) +
          (counts[StatutPresence.CANTINE] ?? 0);
        const total = Object.values(counts).reduce((s, v) => s + v, 0);

        return {
          sectionNom: section.nom,
          niveau: section.niveau,
          totalSaisies: total,
          tauxPresence: total > 0 ? Math.round((present / total) * 100) : 0,
          tauxAbsence:
            total > 0
              ? Math.round(((counts[StatutPresence.ABSENT] ?? 0) / total) * 100)
              : 0,
        };
      }),
    );

    // Taux global de présence
    const totalSaisies = presencesParSection.reduce(
      (s, p) => s + p.totalSaisies,
      0,
    );
    const tauxPresenceGlobal =
      presencesParSection.length > 0
        ? Math.round(
            presencesParSection.reduce(
              (s, p) => s + p.tauxPresence * p.totalSaisies,
              0,
            ) / (totalSaisies || 1),
          )
        : 0;

    // Acquis par domaine
    const acquisAgg = await this.acquisModel.aggregate([
      {
        $match: {
          ecoleId: new Types.ObjectId(ecoleId),
          periode: { $regex: `^${debutAnnee}` },
        },
      },
      {
        $group: {
          _id: '$domaine',
          acquis: { $sum: { $cond: [{ $eq: ['$niveau', 'acquis'] }, 1, 0] } },
          enCours: {
            $sum: { $cond: [{ $eq: ['$niveau', 'en_cours'] }, 1, 0] },
          },
          nonEvalue: {
            $sum: { $cond: [{ $eq: ['$niveau', 'non_evalue'] }, 1, 0] },
          },
        },
      },
    ]);

    const acquisParDomaine: StatsAcquis[] = acquisAgg.map((row) => {
      const totalRow = row.acquis + row.enCours + row.nonEvalue;
      return {
        domaine: row._id as string,
        acquis: row.acquis as number,
        enCours: row.enCours as number,
        nonEvalue: row.nonEvalue as number,
        tauxAcquisition:
          totalRow > 0 ? Math.round((row.acquis / totalRow) * 100) : 0,
      };
    });

    return {
      presencesParSection,
      tauxPresenceGlobal,
      acquisParDomaine,
      periodeDebut,
      periodeFin,
    };
  }
}
