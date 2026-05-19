import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Evenement, EvenementDocument } from './evenement.schema';
import { CreateEvenementDto } from './dto/create-evenement.dto';

@Injectable()
export class AgendaService {
  constructor(
    @InjectModel(Evenement.name) private evenementModel: Model<EvenementDocument>,
  ) {}

  async findByEcole(
    ecoleId: string,
    dateDebut?: string,
    dateFin?: string,
    includeStaffOnly = false,
  ) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
    };
    if (!includeStaffOnly) filter.visibleParents = true;

    if (dateDebut || dateFin) {
      const dateFilter: Record<string, Date> = {};
      if (dateDebut) dateFilter.$gte = new Date(dateDebut);
      if (dateFin)   dateFilter.$lte = new Date(dateFin);
      filter.dateDebut = dateFilter;
    }

    return this.evenementModel
      .find(filter)
      .sort({ dateDebut: 1 })
      .lean()
      .exec();
  }

  async findById(id: string, ecoleId: string) {
    const ev = await this.evenementModel.findById(id).lean().exec();
    if (!ev) throw new NotFoundException('Événement introuvable');
    if (ev.ecoleId.toString() !== ecoleId) throw new ForbiddenException('Accès refusé');
    return ev;
  }

  async create(dto: CreateEvenementDto, creePar: string) {
    return this.evenementModel.create({
      ecoleId:        new Types.ObjectId(dto.ecoleId),
      titre:          dto.titre,
      description:    dto.description ?? null,
      dateDebut:      new Date(dto.dateDebut),
      dateFin:        new Date(dto.dateFin),
      type:           dto.type,
      destinataires:  dto.destinataires ?? 'ecole',
      sectionId:      dto.sectionId ? new Types.ObjectId(dto.sectionId) : null,
      creePar:        new Types.ObjectId(creePar),
      visibleParents: dto.visibleParents ?? true,
    });
  }

  async update(
    id: string,
    dto: Partial<CreateEvenementDto>,
    userId: string,
    isDirecteur: boolean,
  ) {
    const ev = await this.evenementModel.findById(id).lean().exec();
    if (!ev) throw new NotFoundException('Événement introuvable');
    if (!isDirecteur && !ev.creePar.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException('Seul le créateur ou le directeur peut modifier cet événement');
    }

    const update: Record<string, unknown> = {};
    if (dto.titre          !== undefined) update.titre          = dto.titre;
    if (dto.description    !== undefined) update.description    = dto.description;
    if (dto.dateDebut      !== undefined) update.dateDebut      = new Date(dto.dateDebut);
    if (dto.dateFin        !== undefined) update.dateFin        = new Date(dto.dateFin);
    if (dto.type           !== undefined) update.type           = dto.type;
    if (dto.visibleParents !== undefined) update.visibleParents = dto.visibleParents;

    return this.evenementModel
      .findByIdAndUpdate(id, update, { returnDocument: 'after' })
      .lean()
      .exec();
  }

  async remove(id: string, userId: string, isDirecteur: boolean) {
    const ev = await this.evenementModel.findById(id).lean().exec();
    if (!ev) throw new NotFoundException('Événement introuvable');
    if (!isDirecteur && !ev.creePar.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException('Seul le créateur ou le directeur peut supprimer cet événement');
    }
    await this.evenementModel.findByIdAndDelete(id).exec();
    return { message: 'Événement supprimé' };
  }
}
