import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { JwtService } from '@nestjs/jwt';
import { GaleriePhoto, GaleriePhotoDocument } from './galerie-photo.schema';
import { UploadService } from '../upload/upload.service';

const PARTAGE_TTL_SECONDS = 7 * 24 * 3600; // 7 jours

@Injectable()
export class GalerieService {
  constructor(
    @InjectModel(GaleriePhoto.name) private model: Model<GaleriePhotoDocument>,
    private readonly uploadService: UploadService,
    private readonly jwtService: JwtService,
  ) {}

  async findByEcole(ecoleId: string, sectionId?: string, album?: string, eleveId?: string) {
    const filter: Record<string, unknown> = { ecoleId: new Types.ObjectId(ecoleId) };
    if (sectionId) filter.sectionId = new Types.ObjectId(sectionId);
    if (album)     filter.album = album;
    if (eleveId)   filter.eleveId = new Types.ObjectId(eleveId);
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
    eleveId?: string,
  ) {
    const ext = file.mimetype.split('/')[1] ?? 'jpg';
    const objectPath = `${ecoleId}/galerie/${album}/${uuidv4()}.${ext}`;
    await this.uploadService.uploadFile(objectPath, file.buffer, file.mimetype);

    const photo = await this.model.create({
      ecoleId:    new Types.ObjectId(ecoleId),
      sectionId:  sectionId ? new Types.ObjectId(sectionId) : null,
      eleveId:    eleveId   ? new Types.ObjectId(eleveId)   : null,
      album,
      minioPath:  objectPath,
      legende:    legende ?? null,
      uploadedBy,
    });

    const url = await this.uploadService.getSignedUrl(objectPath);
    return { ...photo.toObject(), url };
  }

  // ── Partage sécurisé ──────────────────────────────────────────────────────

  generatePartageToken(ecoleId: string, album: string): { token: string; expiresAt: string } {
    const payload = { sub: ecoleId, album, type: 'galerie-partage' };
    const token = this.jwtService.sign(payload, { expiresIn: PARTAGE_TTL_SECONDS });
    const expiresAt = new Date(Date.now() + PARTAGE_TTL_SECONDS * 1000).toISOString();
    return { token, expiresAt };
  }

  async getAlbumByToken(token: string) {
    let payload: { sub: string; album: string; type: string };
    try {
      payload = this.jwtService.verify<{ sub: string; album: string; type: string }>(token);
    } catch {
      throw new UnauthorizedException('Lien de partage invalide ou expiré');
    }
    if (payload.type !== 'galerie-partage') {
      throw new UnauthorizedException('Token invalide');
    }
    return this.findByEcole(payload.sub, undefined, payload.album);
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
