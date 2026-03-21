import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Acquis, AcquisDocument, NiveauMaitrise } from './acquis.schema';
import { UpsertAcquisDto } from './dto/upsert-acquis.dto';

@Injectable()
export class AcquisService {
  constructor(
    @InjectModel(Acquis.name) private acquisModel: Model<AcquisDocument>,
  ) {}

  async findByEleve(eleveId: string, periode?: string) {
    const filter: Record<string, unknown> = { eleveId: new Types.ObjectId(eleveId) };
    if (periode) filter.periode = periode;
    return this.acquisModel.find(filter).sort({ domaine: 1, competence: 1 }).lean().exec();
  }

  async upsert(dto: UpsertAcquisDto, saisiPar: string) {
    return this.acquisModel.findOneAndUpdate(
      {
        eleveId:    new Types.ObjectId(dto.eleveId),
        competence: dto.competence,
        periode:    dto.periode,
      },
      {
        $set: {
          ecoleId:     new Types.ObjectId(dto.ecoleId),
          eleveId:     new Types.ObjectId(dto.eleveId),
          competence:  dto.competence,
          domaine:     dto.domaine ?? null,
          niveau:      dto.niveau,
          commentaire: dto.commentaire ?? null,
          saisiPar,
          periode:     dto.periode,
        },
      },
      { upsert: true, returnDocument: 'after' },
    ).lean().exec();
  }

  async applyFromReferentiel(
    ecoleId: string,
    eleveId: string,
    entries: { libelle: string; domaine?: string | null }[],
    periode: string,
    saisiPar: string,
  ) {
    const ops = entries.map((e) => ({
      updateOne: {
        filter: {
          eleveId: new Types.ObjectId(eleveId),
          competence: e.libelle,
          periode,
        },
        update: {
          $setOnInsert: {
            ecoleId: new Types.ObjectId(ecoleId),
            eleveId: new Types.ObjectId(eleveId),
            competence: e.libelle,
            domaine: e.domaine ?? null,
            niveau: NiveauMaitrise.NON_ACQUIS,
            commentaire: null,
            saisiPar,
            periode,
          },
        },
        upsert: true,
      },
    }));
    return this.acquisModel.bulkWrite(ops);
  }

  async getSynthese(eleveId: string, periode: string) {
    const items = await this.acquisModel
      .find({ eleveId: new Types.ObjectId(eleveId), periode })
      .lean()
      .exec();

    const parDomaine: Record<string, { acquis: number; total: number }> = {};
    for (const item of items) {
      const d = item.domaine ?? 'Général';
      if (!parDomaine[d]) parDomaine[d] = { acquis: 0, total: 0 };
      parDomaine[d].total++;
      if (item.niveau === 'acquis' || item.niveau === 'depasse') {
        parDomaine[d].acquis++;
      }
    }
    return { eleveId, periode, total: items.length, parDomaine };
  }
}
