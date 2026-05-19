import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { VieQuotidienne, VieQuotidienneDocument } from './vie-quotidienne.schema';
import { UpsertVqDto } from './dto/upsert-vq.dto';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';

interface HistoriqueOptions {
  dateDebut?: string;
  dateFin?: string;
  sectionId?: string;
  allowedSectionIds?: string[] | null;
}

@Injectable()
export class VieQuotidienneService {
  constructor(
    @InjectModel(VieQuotidienne.name)
    private readonly model: Model<VieQuotidienneDocument>,
    @InjectModel(Eleve.name)
    private readonly eleveModel: Model<EleveDocument>,
  ) {}

  async upsert(dto: UpsertVqDto, auteurId: string): Promise<VieQuotidienne> {
    const filter = { eleveId: new Types.ObjectId(dto.eleveId), date: dto.date };
    const update = {
      $set: {
        ecoleId:     new Types.ObjectId(dto.ecoleId),
        repas:       dto.repas ?? null,
        sieste:      dto.sieste ?? null,
        humeur:      dto.humeur ?? null,
        activites:   dto.activites ?? [],
        commentaire:          dto.commentaire ?? null,
        medicamentAdministre: dto.medicamentAdministre ?? false,
        noteMedicament:       dto.noteMedicament ?? null,
        auteurId,
      },
    };
    return this.model.findOneAndUpdate(filter, update, { upsert: true, new: true }).lean().exec();
  }

  async getByEleveDate(eleveId: string, date: string): Promise<VieQuotidienne | null> {
    return this.model.findOne({ eleveId: new Types.ObjectId(eleveId), date }).lean().exec();
  }

  async getByEleve(eleveId: string, limit = 30): Promise<VieQuotidienne[]> {
    return this.model
      .find({ eleveId: new Types.ObjectId(eleveId) })
      .sort({ date: -1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async getByEcoleDate(ecoleId: string, date: string, sectionId?: string): Promise<VieQuotidienne[]> {
    const filter: Record<string, unknown> = { ecoleId: new Types.ObjectId(ecoleId), date };
    if (sectionId) {
      if (sectionId === 'NO_SECTION') return [];
      const eleves = await this.eleveModel
        .find({
          ecoleId: new Types.ObjectId(ecoleId),
          actif: true,
          sectionId: new Types.ObjectId(sectionId),
        })
        .select('_id')
        .lean()
        .exec();

      if (eleves.length === 0) return [];
      filter.eleveId = { $in: eleves.map((eleve) => eleve._id) };
    }
    return this.model.find(filter).lean().exec();
  }

  async getHistorique(ecoleId: string, opts: HistoriqueOptions) {
    const eleveFilter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      actif: true,
    };

    if (opts.allowedSectionIds !== undefined && opts.allowedSectionIds !== null) {
      if (opts.allowedSectionIds.length === 0) return [];
      eleveFilter.sectionId = {
        $in: opts.allowedSectionIds.map((id) => new Types.ObjectId(id)),
      };
    } else if (opts.sectionId) {
      eleveFilter.sectionId = new Types.ObjectId(opts.sectionId);
    }

    const eleves = await this.eleveModel
      .find(eleveFilter)
      .select('_id prenom nom sectionId')
      .lean()
      .exec();

    if (eleves.length === 0) return [];

    const eleveMap = new Map(eleves.map((eleve) => [eleve._id.toString(), eleve]));
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      eleveId: { $in: eleves.map((eleve) => eleve._id) },
    };

    const dateFilter: Record<string, string> = {};
    if (opts.dateDebut) dateFilter.$gte = opts.dateDebut;
    if (opts.dateFin) dateFilter.$lte = opts.dateFin;
    if (Object.keys(dateFilter).length > 0) {
      filter.date = dateFilter;
    }

    const entries = await this.model
      .find(filter)
      .sort({ date: -1, updatedAt: -1, createdAt: -1 })
      .lean()
      .exec();

    return entries.map((entry) => {
      const eleve = eleveMap.get(entry.eleveId.toString());
      return {
        ...entry,
        elevePrenom: eleve?.prenom ?? '',
        eleveNom: eleve?.nom ?? '',
        sectionId: eleve?.sectionId?.toString() ?? null,
      };
    });
  }
}
