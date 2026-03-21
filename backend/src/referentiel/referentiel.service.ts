import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CompetenceRef, CompetenceRefDocument } from './competence-ref.schema';
import { CreateCompetenceRefDto } from './dto/create-competence-ref.dto';
import { UpdateCompetenceRefDto } from './dto/update-competence-ref.dto';
import { AcquisService } from '../acquis/acquis.service';
import { ApplyReferentielDto } from './dto/apply-referentiel.dto';

@Injectable()
export class ReferentielService {
  constructor(
    @InjectModel(CompetenceRef.name) private model: Model<CompetenceRefDocument>,
    private acquisService: AcquisService,
  ) {}

  findByEcole(ecoleId: string, niveau?: string) {
    const filter: Record<string, unknown> = { ecoleId: new Types.ObjectId(ecoleId) };
    if (niveau) filter.niveau = niveau;
    return this.model.find(filter).sort({ niveau: 1, domaine: 1, ordre: 1 }).lean().exec();
  }

  async create(dto: CreateCompetenceRefDto) {
    return this.model.create({
      ecoleId: new Types.ObjectId(dto.ecoleId),
      niveau: dto.niveau,
      domaine: dto.domaine ?? null,
      libelle: dto.libelle,
      ordre: dto.ordre ?? 0,
    });
  }

  async update(id: string, dto: UpdateCompetenceRefDto) {
    const doc = await this.model
      .findByIdAndUpdate(id, { $set: dto }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!doc) throw new NotFoundException('Compétence introuvable');
    return doc;
  }

  async remove(id: string) {
    const doc = await this.model.findByIdAndDelete(id).lean().exec();
    if (!doc) throw new NotFoundException('Compétence introuvable');
    return { deleted: true };
  }

  async apply(dto: ApplyReferentielDto, saisiPar: string) {
    const competences = await this.model
      .find({ ecoleId: new Types.ObjectId(dto.ecoleId), niveau: dto.niveau })
      .lean()
      .exec();

    if (competences.length === 0) {
      return { inserted: 0, message: 'Aucune compétence dans le référentiel pour ce niveau.' };
    }

    const result = await this.acquisService.applyFromReferentiel(
      dto.ecoleId,
      dto.eleveId,
      competences.map((c) => ({ libelle: c.libelle, domaine: c.domaine })),
      dto.periode,
      saisiPar,
    );

    return { inserted: result.upsertedCount, total: competences.length };
  }
}
