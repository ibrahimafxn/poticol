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

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/mpeg', 'audio/ogg', 'video/mp4', 'video/webm'];
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 Mo

@Injectable()
export class PortfolioService {
  constructor(
    @InjectModel(PortfolioItem.name) private itemModel: Model<PortfolioItemDocument>,
    private uploadService: UploadService,
  ) {}

  async findByEleve(eleveId: string) {
    const items = await this.itemModel
      .find({ eleveId: new Types.ObjectId(eleveId) })
      .lean()
      .exec();

    return Promise.all(
      items.map(async (item) => {
        let url: string | null = null;
        try {
          url = await this.uploadService.getSignedUrl(item.minioPath);
        } catch (err) {
          console.warn('[Portfolio] getSignedUrl failed:', err);
        }
        return { ...item, url };
      }),
    );
  }

  async addItem(
    dto: CreatePortfolioItemDto,
    file: Express.Multer.File,
    ajoutePar: string,
  ) {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      throw new BadRequestException('Type de fichier non autorisé');
    }

    if ((file.mimetype === 'video/mp4' || file.mimetype === 'video/webm') && file.size > MAX_VIDEO_SIZE) {
      throw new BadRequestException('La vidéo ne doit pas dépasser 50 Mo');
    }

    const ext = file.originalname.split('.').pop() ?? 'bin';
    const objectPath = `portfolio/${dto.ecoleId}/${dto.eleveId}/${Date.now()}.${ext}`;

    await this.uploadService.uploadFile(objectPath, file.buffer, file.mimetype);

    return this.itemModel.create({
      ecoleId:                new Types.ObjectId(dto.ecoleId),
      eleveId:                new Types.ObjectId(dto.eleveId),
      titre:                  dto.titre,
      description:            dto.description ?? null,
      typeFichier:            this.mimeToType(file.mimetype),
      minioPath:              objectPath,
      ajoutePar,
      domaine:                dto.domaine ?? null,
      competenceIds:          (dto.competenceIds ?? []).map(id => new Types.ObjectId(id)),
      commentaireEnseignant:  dto.commentaireEnseignant ?? null,
      niveauEleve:            dto.niveauEleve ?? null,
    });
  }

  private mimeToType(mime: string): string {
    if (mime.startsWith('image/'))  return 'image';
    if (mime.startsWith('audio/'))  return 'audio';
    if (mime.startsWith('video/'))  return 'video';
    return 'document';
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
