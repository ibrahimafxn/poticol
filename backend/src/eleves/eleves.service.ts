import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from './eleve.schema';
import { CreateEleveDto } from './dto/create-eleve.dto';
import { UpdateEleveDto } from './dto/update-eleve.dto';
import { Role } from '../common/enums/roles.enum';
import { UploadService } from '../upload/upload.service';

interface RequestUser {
  userId: string;
  roles: string[];
}

@Injectable()
export class ElevesService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    private uploadService: UploadService,
  ) {}

  async findAll(user: RequestUser, ecoleId: string) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      actif: true,
    };

    // PARENT ne voit que ses propres enfants
    if (user.roles.includes(Role.PARENT)) {
      filter.parentIds = new Types.ObjectId(user.userId);
    }

    const eleves = await this.eleveModel.find(filter).lean().exec();
    return this.attachPhotoUrls(eleves);
  }

  async findOne(id: string, user: RequestUser) {
    const eleve = await this.eleveModel.findById(id).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    if (
      user.roles.includes(Role.PARENT) &&
      !eleve.parentIds.some((pid) => pid.toString() === user.userId)
    ) {
      throw new ForbiddenException('Accès refusé');
    }

    const [withUrl] = await this.attachPhotoUrls([eleve]);
    return withUrl;
  }

  async create(dto: CreateEleveDto) {
    const eleve = new this.eleveModel({
      ...dto,
      ecoleId: new Types.ObjectId(dto.ecoleId),
      sectionId: dto.sectionId ? new Types.ObjectId(dto.sectionId) : undefined,
    });
    return eleve.save();
  }

  async update(id: string, dto: UpdateEleveDto) {
    const eleve = await this.eleveModel
      .findByIdAndUpdate(id, dto, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    return eleve;
  }

  async setCantine(id: string, inscrit: boolean) {
    const eleve = await this.eleveModel
      .findByIdAndUpdate(id, { inscritCantine: inscrit }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    return eleve;
  }

  async archive(id: string) {
    const eleve = await this.eleveModel
      .findByIdAndUpdate(id, { actif: false }, { returnDocument: 'after' })
      .lean()
      .exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    return eleve;
  }

  private async attachPhotoUrls(
    eleves: Array<EleveDocument | Record<string, unknown>>,
  ) {
    return Promise.all(
      eleves.map(async (e) => {
        const eleve = e as EleveDocument;
        const photoUrl = eleve.photoMinioPath
          ? await this.uploadService.getSignedUrl(eleve.photoMinioPath)
          : null;
        return { ...eleve, photoUrl };
      }),
    );
  }
}
