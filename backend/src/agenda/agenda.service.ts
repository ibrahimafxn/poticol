import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Evenement, EvenementDocument } from './evenement.schema';
import { CreateEvenementDto } from './dto/create-evenement.dto';
import { SectionAccessService } from '../sections/section-access.service';
import { Role } from '../common/enums/roles.enum';
import { UploadService } from '../upload/upload.service';

interface RequestUser {
  userId: string;
  roles: string[];
}

const STAFF_ROLES: string[] = [
  Role.ENSEIGNANT,
  Role.ATSEM,
  Role.DIRECTEUR,
  Role.ADMIN,
];

@Injectable()
export class AgendaService {
  constructor(
    @InjectModel(Evenement.name)
    private evenementModel: Model<EvenementDocument>,
    private readonly sectionAccess: SectionAccessService,
    private readonly uploadService: UploadService,
  ) {}

  async findByEcole(
    ecoleId: string,
    dateDebut: string | undefined,
    dateFin: string | undefined,
    user: RequestUser,
  ) {
    const isStaff = user.roles.some((r) => STAFF_ROLES.includes(r));

    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
    };
    if (!isStaff) filter.visibleParents = true;

    // ENSEIGNANT/ATSEM : événements de l'école entière (sectionId null) +
    // événements rattachés à l'une de leurs sections.
    const sectionIds = await this.sectionAccess.getSectionIdsForUser(
      user.userId,
      user.roles,
      ecoleId,
    );
    if (sectionIds !== null) {
      const allowed = sectionIds.map((id) => new Types.ObjectId(id));
      filter.$or = [{ sectionId: null }, { sectionId: { $in: allowed } }];
    }

    if (dateDebut || dateFin) {
      const dateFilter: Record<string, Date> = {};
      if (dateDebut) dateFilter.$gte = new Date(dateDebut);
      if (dateFin) dateFilter.$lte = new Date(dateFin);
      filter.dateDebut = dateFilter;
    }

    const docs = await this.evenementModel
      .find(filter)
      .sort({ dateDebut: 1 })
      .lean()
      .exec();
    return this.toDtos(docs);
  }

  async findById(id: string, ecoleId: string, user: RequestUser) {
    const ev = await this.evenementModel.findById(id).lean().exec();
    if (!ev) throw new NotFoundException('Événement introuvable');
    if (ev.ecoleId.toString() !== ecoleId)
      throw new ForbiddenException('Accès refusé');

    // ENSEIGNANT/ATSEM : un événement rattaché à une section doit être l'une des leurs.
    const sectionIds = await this.sectionAccess.getSectionIdsForUser(
      user.userId,
      user.roles,
      ecoleId,
    );
    if (sectionIds !== null && ev.sectionId) {
      if (!sectionIds.includes(ev.sectionId.toString())) {
        throw new ForbiddenException(
          'Accès refusé : événement hors de votre périmètre de section',
        );
      }
    }
    return this.toDto(ev);
  }

  async create(dto: CreateEvenementDto, user: RequestUser) {
    // ENSEIGNANT/ATSEM : ne peut créer un événement de section que pour ses sections.
    if (dto.sectionId) {
      await this.sectionAccess.assertSectionAllowed(
        user.userId,
        user.roles,
        dto.ecoleId,
        dto.sectionId,
      );
    }
    const doc = await this.evenementModel.create({
      ecoleId: new Types.ObjectId(dto.ecoleId),
      titre: dto.titre,
      description: dto.description ?? null,
      dateDebut: new Date(dto.dateDebut),
      dateFin: new Date(dto.dateFin),
      type: dto.type,
      destinataires: dto.destinataires ?? 'ecole',
      sectionId: dto.sectionId ? new Types.ObjectId(dto.sectionId) : null,
      coverMinioPath: dto.coverMinioPath ?? null,
      creePar: new Types.ObjectId(user.userId),
      visibleParents: dto.visibleParents ?? true,
    });
    return this.toDto(
      'toObject' in doc && typeof doc.toObject === 'function'
        ? doc.toObject()
        : doc,
    );
  }

  async uploadCover(
    ecoleId: string,
    user: RequestUser,
    file: Express.Multer.File,
  ) {
    const ext = file.mimetype.split('/')[1] ?? 'jpg';
    const objectPath = `agenda/${ecoleId}/${user.userId}/${Date.now()}-cover.${ext}`;
    const coverMinioPath = await this.uploadService.uploadFile(
      objectPath,
      file.buffer,
      file.mimetype,
    );
    const coverUrl = await this.uploadService
      .getSignedUrl(coverMinioPath)
      .catch(() => null);
    return { coverMinioPath, coverUrl };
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
      throw new ForbiddenException(
        'Seul le créateur ou le directeur peut modifier cet événement',
      );
    }

    const update: Record<string, unknown> = {};
    if (dto.titre !== undefined) update.titre = dto.titre;
    if (dto.description !== undefined) update.description = dto.description;
    if (dto.dateDebut !== undefined) update.dateDebut = new Date(dto.dateDebut);
    if (dto.dateFin !== undefined) update.dateFin = new Date(dto.dateFin);
    if (dto.type !== undefined) update.type = dto.type;
    if (dto.visibleParents !== undefined)
      update.visibleParents = dto.visibleParents;
    if (dto.coverMinioPath !== undefined)
      update.coverMinioPath = dto.coverMinioPath;

    const updated = await this.evenementModel
      .findByIdAndUpdate(id, update, { returnDocument: 'after' })
      .lean()
      .exec();
    return updated ? this.toDto(updated) : updated;
  }

  async remove(id: string, userId: string, isDirecteur: boolean) {
    const ev = await this.evenementModel.findById(id).lean().exec();
    if (!ev) throw new NotFoundException('Événement introuvable');
    if (!isDirecteur && !ev.creePar.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException(
        'Seul le créateur ou le directeur peut supprimer cet événement',
      );
    }
    await this.evenementModel.findByIdAndDelete(id).exec();
    return { message: 'Événement supprimé' };
  }

  private async toDtos(docs: unknown[]) {
    return Promise.all(docs.map((doc) => this.toDto(doc)));
  }

  private async toDto(doc: unknown) {
    const ev = doc as Record<string, unknown> & {
      coverMinioPath?: string | null;
    };
    const coverUrl = ev.coverMinioPath
      ? await this.uploadService
          .getSignedUrl(ev.coverMinioPath)
          .catch(() => null)
      : null;
    return { ...ev, coverUrl };
  }
}
