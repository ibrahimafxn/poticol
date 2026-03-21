import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EmploiDuTemps, EmploiDuTempsDocument } from './emploi-du-temps.schema';

export interface CreateCreneauDto {
  ecoleId: string;
  sectionId: string;
  jour: number;
  heureDebut: string;
  heureFin: string;
  matiere: string;
  description?: string;
  couleur?: string;
}

@Injectable()
export class EmploiDuTempsService {
  constructor(
    @InjectModel(EmploiDuTemps.name) private model: Model<EmploiDuTempsDocument>,
  ) {}

  async findBySection(ecoleId: string, sectionId: string) {
    return this.model
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        sectionId: new Types.ObjectId(sectionId),
      })
      .sort({ jour: 1, heureDebut: 1 })
      .lean()
      .exec();
  }

  async create(dto: CreateCreneauDto) {
    return this.model.create({
      ecoleId:     new Types.ObjectId(dto.ecoleId),
      sectionId:   new Types.ObjectId(dto.sectionId),
      jour:        dto.jour,
      heureDebut:  dto.heureDebut,
      heureFin:    dto.heureFin,
      matiere:     dto.matiere,
      description: dto.description ?? null,
      couleur:     dto.couleur ?? '#1565c0',
    });
  }

  async update(id: string, dto: Partial<CreateCreneauDto>) {
    const updated = await this.model
      .findByIdAndUpdate(id, { $set: dto }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('Créneau introuvable');
    return updated;
  }

  async remove(id: string) {
    await this.model.deleteOne({ _id: new Types.ObjectId(id) });
    return { deleted: true };
  }
}
