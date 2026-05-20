import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Section, SectionDocument } from './section.schema';
import { Role } from '../common/enums/roles.enum';

@Injectable()
export class SectionAccessService {
  constructor(
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
  ) {}

  /**
   * Retourne le sectionId auquel l'utilisateur a accès.
   *
   * - DIRECTEUR / ADMIN : pas de restriction → retourne requestedSectionId tel quel.
   * - ENSEIGNANT / ATSEM : forcé sur la section où enseignantId === userId.
   *   Si l'enseignant n'a pas de section, retourne 'NO_SECTION' (aucun résultat renvoyé).
   *
   * Le requestedSectionId est ignoré pour ENSEIGNANT/ATSEM.
   */
  async resolveAllowed(
    userId: string,
    roles: string[],
    ecoleId: string,
    requestedSectionId?: string,
  ): Promise<string | undefined> {
    const isTeacher = roles.includes(Role.ENSEIGNANT) || roles.includes(Role.ATSEM);
    if (!isTeacher) return requestedSectionId;

    const section = await this.sectionModel
      .findOne({ ecoleId: new Types.ObjectId(ecoleId), enseignantId: new Types.ObjectId(userId) })
      .select('_id')
      .lean()
      .exec();

    return section ? section._id.toString() : 'NO_SECTION';
  }

  /** Retourne la section de l'enseignant, ou null si non assigné / non enseignant. */
  async getSectionForUser(userId: string, roles: string[], ecoleId: string): Promise<string | null> {
    const isTeacher = roles.includes(Role.ENSEIGNANT) || roles.includes(Role.ATSEM);
    if (!isTeacher) return null;

    const section = await this.sectionModel
      .findOne({ ecoleId: new Types.ObjectId(ecoleId), enseignantId: new Types.ObjectId(userId) })
      .select('_id')
      .lean()
      .exec();

    return section ? section._id.toString() : null;
  }

  /**
   * Retourne les IDs de toutes les sections assignées à un enseignant/ATSEM.
   * Retourne null si l'utilisateur n'est pas un enseignant (pas de restriction).
   * Retourne [] si l'enseignant n'est assigné à aucune section.
   */
  async getSectionIdsForUser(userId: string, roles: string[], ecoleId: string): Promise<string[] | null> {
    const isTeacher = roles.includes(Role.ENSEIGNANT) || roles.includes(Role.ATSEM);
    if (!isTeacher) return null;

    const sections = await this.sectionModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), enseignantId: new Types.ObjectId(userId) })
      .select('_id')
      .lean()
      .exec();

    return sections.map((s) => s._id.toString());
  }
}
