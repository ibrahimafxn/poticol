import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PortfolioItem, PortfolioItemDocument } from './portfolio-item.schema';
import { UploadService } from '../upload/upload.service';
import { CreatePortfolioItemDto } from './dto/create-portfolio-item.dto';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/mpeg', 'audio/ogg'];

@Injectable()
export class PortfolioService {
  constructor(
    @InjectModel(PortfolioItem.name) private itemModel: Model<PortfolioItemDocument>,
    private uploadService: UploadService,
  ) {}

  async findByEleve(eleveId: string) {
    return this.itemModel
      .find({ eleveId: new Types.ObjectId(eleveId) })
      .lean()
      .exec();
  }

  async addItem(
    dto: CreatePortfolioItemDto,
    file: Express.Multer.File,
    ajoutePar: string,
  ) {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      throw new BadRequestException('Type de fichier non autorisé');
    }

    const ext = file.originalname.split('.').pop() ?? 'bin';
    const objectPath = `portfolio/${dto.ecoleId}/${dto.eleveId}/${Date.now()}.${ext}`;

    await this.uploadService.uploadFile(objectPath, file.buffer, file.mimetype);

    return this.itemModel.create({
      ecoleId:     new Types.ObjectId(dto.ecoleId),
      eleveId:     new Types.ObjectId(dto.eleveId),
      titre:       dto.titre,
      description: dto.description ?? null,
      typeFichier: dto.typeFichier,
      minioPath:   objectPath,
      ajoutePar,
    });
  }

  async deleteItem(id: string) {
    const item = await this.itemModel.findById(id).exec();
    if (!item) throw new NotFoundException('Fichier introuvable');

    try {
      await this.uploadService.deletePhoto(item.minioPath);
    } catch {
      // Silencieux si MinIO indisponible
    }

    await this.itemModel.findByIdAndDelete(id).exec();
    return { message: 'Fichier supprimé' };
  }
}
