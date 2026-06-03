import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { Section, SectionDocument } from '../sections/section.schema';
import { InscrireEleveDto } from './dto/inscrire-eleve.dto';
import { ClotureAnneeDto } from './dto/cloture-annee.dto';

@Injectable()
export class InscriptionsService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
  ) {}

  /** Affecter un élève à une section pour l'année scolaire */
  async inscrire(dto: InscrireEleveDto) {
    const [eleve, section] = await Promise.all([
      this.eleveModel.findById(dto.eleveId).lean().exec(),
      this.sectionModel.findById(dto.sectionId).lean().exec(),
    ]);
    if (!eleve) throw new NotFoundException('Élève introuvable');
    if (!section) throw new NotFoundException('Section introuvable');
    if (section.anneeScol !== dto.anneeScol) {
      throw new BadRequestException(
        `La section "${section.nom}" n'appartient pas à l'année ${dto.anneeScol}`,
      );
    }

    // Vérifier la capacité
    const enrolled = await this.eleveModel
      .countDocuments({
        sectionId: new Types.ObjectId(dto.sectionId),
        actif: true,
      })
      .exec();
    if (enrolled >= section.capacite) {
      throw new BadRequestException(
        `La section "${section.nom}" est complète (${section.capacite} élèves max)`,
      );
    }

    await this.eleveModel
      .findByIdAndUpdate(dto.eleveId, {
        sectionId: new Types.ObjectId(dto.sectionId),
        actif: true,
      })
      .exec();

    return {
      message: `Élève inscrit en ${section.nom} (${dto.anneeScol})`,
      sectionId: dto.sectionId,
    };
  }

  /** Changer un élève de section */
  async changerSection(eleveId: string, sectionId: string) {
    const [eleve, section] = await Promise.all([
      this.eleveModel.findById(eleveId).lean().exec(),
      this.sectionModel.findById(sectionId).lean().exec(),
    ]);
    if (!eleve) throw new NotFoundException('Élève introuvable');
    if (!section) throw new NotFoundException('Section introuvable');

    await this.eleveModel
      .findByIdAndUpdate(eleveId, {
        sectionId: new Types.ObjectId(sectionId),
      })
      .exec();

    return { message: `Élève transféré en ${section.nom}`, sectionId };
  }

  /**
   * Clôture d'année scolaire :
   * - Désaffecter tous les élèves de leurs sections
   * - Archiver les sections de l'année clôturée (active = false)
   */
  async clotureAnnee(dto: ClotureAnneeDto) {
    const ecoleId = new Types.ObjectId(dto.ecoleId);

    // Récupérer toutes les sections de l'année
    const sections = await this.sectionModel
      .find({
        ecoleId,
        anneeScol: dto.anneeScol,
      })
      .lean()
      .exec();

    if (sections.length === 0) {
      throw new NotFoundException(
        `Aucune section pour l'année ${dto.anneeScol}`,
      );
    }

    const sectionIds = sections.map((s) => s._id);

    // Désaffecter les élèves
    const updateResult = await this.eleveModel.updateMany(
      { sectionId: { $in: sectionIds } },
      { $unset: { sectionId: '' } },
    );

    // Archiver les sections
    await this.sectionModel.updateMany(
      { ecoleId, anneeScol: dto.anneeScol },
      { active: false },
    );

    return {
      message: `Clôture ${dto.anneeScol} effectuée`,
      sectionsArchivees: sections.length,
      elevesDesaffectes: updateResult.modifiedCount,
    };
  }
}
