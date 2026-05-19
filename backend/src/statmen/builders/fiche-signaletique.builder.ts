import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { School, SchoolDocument } from '../../schools/school.schema';

export interface FicheSignaletique {
  nomEtablissement: string;
  typeEtablissement: string;
  typeGestion: string;
  ville: string;
  adresse: string | null;
  telephone: string | null;
  numeroAgrement: string | null;
  codeIepp: string | null;
  anneeScol: string;
}

@Injectable()
export class FicheSignaletiqueBuilder {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
  ) {}

  async build(ecoleId: string, anneeScol: string): Promise<FicheSignaletique> {
    const school = await this.schoolModel
      .findById(new Types.ObjectId(ecoleId))
      .lean()
      .exec();

    if (!school) throw new Error(`École introuvable: ${ecoleId}`);

    return {
      nomEtablissement:  school.nom,
      typeEtablissement: school.typeEtablissement,
      typeGestion:       (school as any).typeGestion ?? 'prive_laic',
      ville:             school.ville,
      adresse:           school.adresse,
      telephone:         school.telephone,
      numeroAgrement:    (school as any).numeroAgrement ?? null,
      codeIepp:          (school as any).codeIepp ?? null,
      anneeScol,
    };
  }
}
