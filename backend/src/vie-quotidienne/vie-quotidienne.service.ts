import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { VieQuotidienne, VieQuotidienneDocument } from './vie-quotidienne.schema';
import { UpsertVqDto } from './dto/upsert-vq.dto';

@Injectable()
export class VieQuotidienneService {
  constructor(
    @InjectModel(VieQuotidienne.name)
    private readonly model: Model<VieQuotidienneDocument>,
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
    if (sectionId) filter.sectionId = new Types.ObjectId(sectionId);
    return this.model.find(filter).lean().exec();
  }
}
