import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Appreciation, AppreciationDocument } from './appreciation.schema';

@Injectable()
export class AppreciationsService {
  constructor(
    @InjectModel(Appreciation.name) private model: Model<AppreciationDocument>,
  ) {}

  async findByEleve(eleveId: string, periode?: string) {
    const filter: Record<string, unknown> = { eleveId: new Types.ObjectId(eleveId) };
    if (periode) filter.periode = periode;
    return this.model.find(filter).sort({ createdAt: -1 }).lean().exec();
  }

  async upsert(eleveId: string, ecoleId: string, periode: string, texte: string, auteurId: string) {
    return this.model.findOneAndUpdate(
      { eleveId: new Types.ObjectId(eleveId), periode },
      {
        $set: {
          eleveId: new Types.ObjectId(eleveId),
          ecoleId: new Types.ObjectId(ecoleId),
          periode,
          texte,
          auteurId,
        },
      },
      { upsert: true, returnDocument: 'after' },
    ).lean().exec();
  }

  async remove(id: string, auteurId: string, isAdmin: boolean) {
    const doc = await this.model.findById(id).lean().exec();
    if (!doc) throw new NotFoundException('Appréciation introuvable');
    if (!isAdmin && doc.auteurId !== auteurId) throw new ForbiddenException();
    await this.model.deleteOne({ _id: new Types.ObjectId(id) });
    return { deleted: true };
  }
}
