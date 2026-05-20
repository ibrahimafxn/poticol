import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from '../../eleves/eleve.schema';
import { Section, SectionDocument } from '../../sections/section.schema';

export interface LigneEffectif {
  sectionNom: string;
  niveau: string;
  garcons: number;
  filles: number;
  total: number;
  ivoiriens: number;
  etrangers: number;
  capacite: number;
  tauxRemplissage: number;
}

export interface EffectifsEleves {
  lignes: LigneEffectif[];
  totalGarcons: number;
  totalFilles: number;
  totalEleves: number;
  totalIvoiriens: number;
  totalEtrangers: number;
}

@Injectable()
export class EffectifsElevesBuilder {
  constructor(
    @InjectModel(Eleve.name)   private eleveModel:   Model<EleveDocument>,
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
  ) {}

  async build(ecoleId: string, anneeScol: string): Promise<EffectifsEleves> {
    const sections = await this.sectionModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), anneeScol, active: true })
      .lean()
      .exec();

    const lignes: LigneEffectif[] = await Promise.all(
      sections.map(async (section) => {
        const eleves = await this.eleveModel
          .find({
            ecoleId:   new Types.ObjectId(ecoleId),
            sectionId: section._id,
            actif:     true,
          })
          .select('genre nationalite')
          .lean()
          .exec();

        const garcons    = eleves.filter(e => e.genre === 'Garçon').length;
        const filles     = eleves.filter(e => e.genre === 'Fille').length;
        const total      = eleves.length;
        const ivoiriens  = eleves.filter(e => (e as any).nationalite === 'CI').length;
        const etrangers  = total - ivoiriens;
        const capacite   = section.capacite ?? 25;

        return {
          sectionNom:      section.nom,
          niveau:          section.niveau,
          garcons,
          filles,
          total,
          ivoiriens,
          etrangers,
          capacite,
          tauxRemplissage: capacite > 0 ? Math.round((total / capacite) * 100) : 0,
        };
      }),
    );

    // Tri par niveau puis par nom
    const ordreNiveau: Record<string, number> = { TPS: 0, PS: 1, MS: 2, GS: 3 };
    lignes.sort((a, b) =>
      (ordreNiveau[a.niveau] ?? 99) - (ordreNiveau[b.niveau] ?? 99) ||
      a.sectionNom.localeCompare(b.sectionNom),
    );

    return {
      lignes,
      totalGarcons:    lignes.reduce((s, l) => s + l.garcons, 0),
      totalFilles:     lignes.reduce((s, l) => s + l.filles, 0),
      totalEleves:     lignes.reduce((s, l) => s + l.total, 0),
      totalIvoiriens:  lignes.reduce((s, l) => s + l.ivoiriens, 0),
      totalEtrangers:  lignes.reduce((s, l) => s + l.etrangers, 0),
    };
  }
}
