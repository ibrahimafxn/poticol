import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Section, SectionDocument } from './section.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { School, SchoolDocument } from '../schools/school.schema';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { SectionAccessService } from './section-access.service';

interface RequestUser {
  userId: string;
  roles: string[];
}

@Injectable()
export class SectionsService {
  constructor(
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
    private sectionAccess: SectionAccessService,
  ) {}

  async findByEcole(
    ecoleId: string,
    anneeScol?: string,
    enseignantId?: string,
  ) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
    };
    if (anneeScol) filter.anneeScol = anneeScol;
    if (enseignantId) filter.enseignantId = new Types.ObjectId(enseignantId);
    return this.sectionModel
      .find(filter)
      .sort({ niveau: 1, nom: 1 })
      .lean()
      .exec();
  }

  async findById(id: string, ecoleId?: string, user?: RequestUser) {
    const section = await this.sectionModel.findById(id).lean().exec();
    if (!section) throw new NotFoundException('Section introuvable');
    if (ecoleId && section.ecoleId.toString() !== ecoleId)
      throw new ForbiddenException('Accès refusé');
    // ENSEIGNANT/ATSEM : le détail n'est lisible que pour leurs propres sections.
    if (user && ecoleId) {
      await this.sectionAccess.assertSectionAllowed(
        user.userId,
        user.roles,
        ecoleId,
        id,
      );
    }
    return section;
  }

  async create(dto: CreateSectionDto) {
    await this.assertSectionAllowedForSchool(dto.ecoleId, dto.niveau);
    const exists = await this.sectionModel
      .findOne({
        ecoleId: new Types.ObjectId(dto.ecoleId),
        nom: dto.nom,
        anneeScol: dto.anneeScol,
      })
      .lean()
      .exec();
    if (exists)
      throw new ConflictException(
        `Une section "${dto.nom}" existe déjà pour ${dto.anneeScol}`,
      );

    return this.sectionModel.create({
      ecoleId: new Types.ObjectId(dto.ecoleId),
      nom: dto.nom,
      niveau: dto.niveau,
      serie: dto.serie ?? null,
      enseignantId: dto.enseignantId
        ? new Types.ObjectId(dto.enseignantId)
        : null,
      capacite: dto.capacite ?? 25,
      anneeScol: dto.anneeScol,
      active: true,
    });
  }

  async update(id: string, dto: UpdateSectionDto, ecoleId: string) {
    const existing = await this.sectionModel
      .findById(id)
      .select('ecoleId')
      .lean()
      .exec();
    if (!existing) throw new NotFoundException('Section introuvable');
    if (existing.ecoleId.toString() !== ecoleId)
      throw new ForbiddenException('Accès refusé');

    const update: Record<string, unknown> = {};
    if (dto.nom !== undefined) update.nom = dto.nom;
    if (dto.capacite !== undefined) update.capacite = dto.capacite;
    if (dto.active !== undefined) update.active = dto.active;
    if (dto.serie !== undefined) update.serie = dto.serie ?? null;

    if (dto.enseignantId !== undefined) {
      update.enseignantId = dto.enseignantId
        ? new Types.ObjectId(dto.enseignantId)
        : null;
    }

    const section = await this.sectionModel
      .findByIdAndUpdate(id, update, { returnDocument: 'after' })
      .lean()
      .exec();
    return section;
  }

  async remove(id: string) {
    const section = await this.sectionModel.findByIdAndDelete(id).lean().exec();
    if (!section) throw new NotFoundException('Section introuvable');
    // Désaffecter les élèves
    await this.eleveModel.updateMany(
      { sectionId: new Types.ObjectId(id) },
      { $unset: { sectionId: '' } },
    );
    return { message: 'Section supprimée' };
  }

  async findElevesBySection(id: string, ecoleId: string, user: RequestUser) {
    const section = await this.sectionModel.findById(id).lean().exec();
    if (!section) throw new NotFoundException('Section introuvable');
    if (section.ecoleId.toString() !== ecoleId)
      throw new ForbiddenException('Accès refusé');
    // ENSEIGNANT/ATSEM : interdit de lister les élèves d'une section qui
    // n'est pas la leur.
    await this.sectionAccess.assertSectionAllowed(
      user.userId,
      user.roles,
      ecoleId,
      id,
    );
    return this.eleveModel
      .find({ sectionId: new Types.ObjectId(id), actif: true })
      .lean()
      .exec();
  }

  private async assertSectionAllowedForSchool(
    ecoleId: string,
    niveau: string,
  ): Promise<void> {
    const school = await this.schoolModel
      .findById(ecoleId)
      .select('typeEtablissement')
      .lean()
      .exec();
    if (!school) throw new NotFoundException('Établissement introuvable');

    const allowed = this.allowedCyclesForSchoolType(school.typeEtablissement);
    const cycle = this.cycleForNiveau(niveau);
    if (!allowed.includes(cycle)) {
      throw new ForbiddenException(
        "Ce niveau n'est pas compatible avec le type de l'établissement",
      );
    }
  }

  private allowedCyclesForSchoolType(
    type?: string,
  ): Array<'maternelle' | 'primaire' | 'college' | 'lycee'> {
    if (type === 'prescolaire' || type === 'maternelle') return ['maternelle'];
    if (type === 'maternelle_primaire') return ['maternelle', 'primaire'];
    if (type === 'primaire') return ['primaire'];
    if (type === 'college') return ['college'];
    if (type === 'lycee') return ['lycee'];
    return ['maternelle', 'primaire', 'college', 'lycee'];
  }

  private cycleForNiveau(
    niveau: string,
  ): 'maternelle' | 'primaire' | 'college' | 'lycee' {
    if (['TPS', 'PS', 'MS', 'GS'].includes(niveau)) return 'maternelle';
    if (['CP1', 'CP2', 'CE1', 'CE2', 'CM1', 'CM2'].includes(niveau))
      return 'primaire';
    if (['6e', '5e', '4e', '3e'].includes(niveau)) return 'college';
    return 'lycee';
  }
}
