import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { UploadService } from '../upload/upload.service';
import { CreateConsentementDto } from './dto/create-consentement.dto';
import { SectionAccessService } from '../sections/section-access.service';
import { Role } from '../common/enums/roles.enum';

interface RequestUser {
  userId: string;
  roles: string[];
}

interface EleveScope {
  ecoleId: Types.ObjectId;
  sectionId?: Types.ObjectId | null;
  parentIds?: Types.ObjectId[];
}

@Injectable()
export class ConsentsService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    private uploadService: UploadService,
    private sectionAccess: SectionAccessService,
  ) {}

  /**
   * Vérifie que l'appelant est dans le périmètre de l'élève visé :
   *  - bonne école (anti cross-tenant) ;
   *  - PARENT : uniquement ses propres enfants ;
   *  - ENSEIGNANT/ATSEM : uniquement les élèves de leurs sections.
   */
  private async assertAccesEleve(
    eleve: EleveScope,
    ecoleId: string,
    user: RequestUser,
  ): Promise<void> {
    if (eleve.ecoleId.toString() !== ecoleId) {
      throw new ForbiddenException('Accès refusé : école non autorisée');
    }
    if (user.roles.includes(Role.PARENT)) {
      const owned = (eleve.parentIds ?? []).some(
        (p) => p.toString() === user.userId,
      );
      if (!owned) throw new ForbiddenException('Accès refusé');
    }
    const sectionIds = await this.sectionAccess.getSectionIdsForUser(
      user.userId,
      user.roles,
      ecoleId,
    );
    if (sectionIds !== null) {
      const sid = eleve.sectionId?.toString();
      if (!sid || !sectionIds.includes(sid)) {
        throw new ForbiddenException(
          'Accès refusé : élève hors de votre périmètre de section',
        );
      }
    }
  }

  async getConsentement(eleveId: string, ecoleId: string, user: RequestUser) {
    const eleve = await this.eleveModel
      .findById(eleveId)
      .select('ecoleId sectionId parentIds consentementImage')
      .lean()
      .exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    await this.assertAccesEleve(eleve, ecoleId, user);
    return eleve.consentementImage ?? null;
  }

  async createConsentement(
    dto: CreateConsentementDto,
    ecoleId: string,
    user: RequestUser,
  ) {
    const eleve = await this.eleveModel.findById(dto.eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    await this.assertAccesEleve(eleve, ecoleId, user);

    if (
      eleve.consentementImage?.accord &&
      !eleve.consentementImage.dateRetrait
    ) {
      throw new BadRequestException(
        'Un consentement actif existe déjà pour cet élève',
      );
    }

    eleve.consentementImage = {
      accord: dto.accord,
      dateSignature: new Date(),
      fichierSigneUrl: dto.fichierSigneUrl ?? undefined,
      dateRetrait: null,
    };

    await eleve.save();
    return eleve.consentementImage;
  }

  /**
   * Retrait immédiat du consentement + suppression de la photo MinIO
   */
  async revoquerConsentement(
    eleveId: string,
    ecoleId: string,
    user: RequestUser,
  ) {
    const eleve = await this.eleveModel.findById(eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    await this.assertAccesEleve(eleve, ecoleId, user);

    if (!eleve.consentementImage || eleve.consentementImage.dateRetrait) {
      throw new BadRequestException('Aucun consentement actif à révoquer');
    }

    // Suppression immédiate de la photo
    if (eleve.photoMinioPath) {
      try {
        await this.uploadService.deletePhoto(eleve.photoMinioPath);
      } catch {
        // Silencieux — on révoque même si MinIO est indisponible
      }
      eleve.photoMinioPath = null;
    }

    eleve.consentementImage.dateRetrait = new Date();
    await eleve.save();

    return {
      message: 'Consentement révoqué et photo supprimée',
      dateRetrait: eleve.consentementImage.dateRetrait,
    };
  }
}
