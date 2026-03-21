import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { GaleriePhoto, GaleriePhotoDocument } from './galerie-photo.schema';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class GalerieService {
  constructor(
    @InjectModel(GaleriePhoto.name) private model: Model<GaleriePhotoDocument>,
    private readonly uploadService: UploadService,
  ) {}

  async findByEcole(ecoleId: string, sectionId?: string) {
    const filter: Record<string, unknown> = { ecoleId: new Types.ObjectId(ecoleId) };
    if (sectionId) filter.sectionId = new Types.ObjectId(sectionId);
    const photos = await this.model.find(filter).sort({ createdAt: -1 }).lean().exec();

    return Promise.all(
      photos.map(async (p) => ({
        ...p,
        url: await this.uploadService.getSignedUrl(p.minioPath),
      })),
    );
  }

  async addPhoto(
    ecoleId: string,
    album: string,
    file: Express.Multer.File,
    uploadedBy: string,
    sectionId?: string,
    legende?: string,
  ) {
    const ext = file.mimetype.split('/')[1] ?? 'jpg';
    const objectPath = `${ecoleId}/galerie/${album}/${uuidv4()}.${ext}`;
    await this.uploadService.uploadFile(objectPath, file.buffer, file.mimetype);

    const photo = await this.model.create({
      ecoleId:    new Types.ObjectId(ecoleId),
      sectionId:  sectionId ? new Types.ObjectId(sectionId) : null,
      album,
      minioPath:  objectPath,
      legende:    legende ?? null,
      uploadedBy,
    });

    const url = await this.uploadService.getSignedUrl(objectPath);
    return { ...photo.toObject(), url };
  }

  async remove(id: string) {
    const photo = await this.model.findById(id).lean().exec();
    if (!photo) throw new NotFoundException('Photo introuvable');
    try {
      await this.uploadService.deletePhoto(photo.minioPath);
    } catch { /* MinIO peut être indisponible */ }
    await this.model.deleteOne({ _id: new Types.ObjectId(id) });
    return { deleted: true };
  }
}
