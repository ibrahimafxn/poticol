import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Evaluation, EvaluationDocument, Trimestre } from './evaluation.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';

export interface MoyenneMatiere {
  matiere: string;
  moyenne: number;       // moyenne pondérée des notes ramenées sur 20
  coefficient: number;   // coef appliqué dans la moyenne générale
  notes: number;         // nombre d'évaluations agrégées
}

export interface BulletinTrimestriel {
  eleveId:        string;
  trimestre:      Trimestre;
  anneeScol:      string;
  parMatiere:     MoyenneMatiere[];
  moyenneGenerale: number;          // sur 20
  rang:            number | null;   // calculé en classe (null si pas demandé)
  effectifClasse:  number | null;
}

@Injectable()
export class EvaluationsService {
  constructor(
    @InjectModel(Evaluation.name) private evalModel: Model<EvaluationDocument>,
    @InjectModel(Eleve.name)      private eleveModel: Model<EleveDocument>,
  ) {}

  // ── CRUD ────────────────────────────────────────────────────────────────

  async create(ecoleId: string, saisiPar: string, dto: CreateEvaluationDto) {
    await this.assertEleveAppartientEcole(dto.eleveId, ecoleId);
    if (dto.bareme !== undefined && dto.note > dto.bareme) {
      throw new ForbiddenException('La note ne peut pas dépasser le barème');
    }
    return this.evalModel.create({
      ecoleId:     new Types.ObjectId(ecoleId),
      eleveId:     new Types.ObjectId(dto.eleveId),
      sectionId:   new Types.ObjectId(dto.sectionId),
      matiere:     dto.matiere,
      type:        dto.type,
      note:        dto.note,
      bareme:      dto.bareme ?? 20,
      coefficient: dto.coefficient ?? 1,
      trimestre:   dto.trimestre,
      anneeScol:   dto.anneeScol,
      dateEval:    dto.dateEval ? new Date(dto.dateEval) : new Date(),
      commentaire: dto.commentaire ?? null,
      saisiPar:    new Types.ObjectId(saisiPar),
    });
  }

  async update(id: string, ecoleId: string, dto: UpdateEvaluationDto) {
    const evalu = await this.evalModel.findById(id).select('ecoleId bareme').lean().exec();
    if (!evalu) throw new NotFoundException('Évaluation introuvable');
    if (evalu.ecoleId.toString() !== ecoleId) {
      throw new ForbiddenException('Accès refusé : école non autorisée');
    }
    const newBareme = dto.bareme ?? evalu.bareme;
    if (dto.note !== undefined && dto.note > newBareme) {
      throw new ForbiddenException('La note ne peut pas dépasser le barème');
    }
    return this.evalModel
      .findByIdAndUpdate(id, dto, { returnDocument: 'after' })
      .lean()
      .exec();
  }

  async remove(id: string, ecoleId: string) {
    const evalu = await this.evalModel.findById(id).select('ecoleId').lean().exec();
    if (!evalu) throw new NotFoundException('Évaluation introuvable');
    if (evalu.ecoleId.toString() !== ecoleId) {
      throw new ForbiddenException('Accès refusé : école non autorisée');
    }
    await this.evalModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  async findByEleve(
    eleveId: string,
    ecoleId: string,
    anneeScol: string,
    trimestre?: Trimestre,
    parentId?: string,
  ) {
    await this.assertEleveAppartientEcole(eleveId, ecoleId, parentId);
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      eleveId: new Types.ObjectId(eleveId),
      anneeScol,
    };
    if (trimestre) filter.trimestre = trimestre;
    return this.evalModel
      .find(filter)
      .sort({ trimestre: 1, matiere: 1, dateEval: -1 })
      .lean()
      .exec();
  }

  // ── Calculs pédagogiques ────────────────────────────────────────────────

  /**
   * Bulletin trimestriel d'un élève : moyennes pondérées par matière puis
   * moyenne générale (pondération par coefficient de matière).
   * Si `withRang` = true, calcule également le rang dans la section.
   */
  async getBulletinTrimestre(
    eleveId: string,
    ecoleId: string,
    anneeScol: string,
    trimestre: Trimestre,
    withRang = true,
    parentId?: string,
  ): Promise<BulletinTrimestriel> {
    await this.assertEleveAppartientEcole(eleveId, ecoleId, parentId);
    const evals = await this.evalModel
      .find({
        ecoleId:   new Types.ObjectId(ecoleId),
        eleveId:   new Types.ObjectId(eleveId),
        anneeScol,
        trimestre,
      })
      .lean()
      .exec();

    const parMatiere = this.calculerMoyennesParMatiere(evals);
    const moyenneGenerale = this.calculerMoyenneGenerale(parMatiere);

    let rang: number | null = null;
    let effectifClasse: number | null = null;

    if (withRang && evals.length > 0) {
      const sectionId = evals[0].sectionId;
      const ranking = await this.calculerRangSection(
        sectionId.toString(),
        ecoleId,
        anneeScol,
        trimestre,
      );
      const me = ranking.find((r) => r.eleveId === eleveId);
      rang = me?.rang ?? null;
      effectifClasse = ranking.length || null;
    }

    return {
      eleveId,
      trimestre,
      anneeScol,
      parMatiere,
      moyenneGenerale,
      rang,
      effectifClasse,
    };
  }

  /**
   * Classement d'une section pour un trimestre donné.
   * Retourne tous les élèves de la section avec leur moyenne et leur rang.
   * En cas d'ex-aequo, on attribue le même rang (méthode "dense").
   */
  async classementSection(
    sectionId: string,
    ecoleId: string,
    anneeScol: string,
    trimestre: Trimestre,
  ) {
    return this.calculerRangSection(sectionId, ecoleId, anneeScol, trimestre);
  }

  // ── Helpers ─────────────────────────────────────────────────────────────

  private async assertEleveAppartientEcole(
    eleveId: string,
    ecoleId: string,
    parentId?: string,
  ): Promise<void> {
    const eleve = await this.eleveModel
      .findById(eleveId)
      .select('ecoleId parentIds')
      .lean()
      .exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
    if (eleve.ecoleId.toString() !== ecoleId) {
      throw new ForbiddenException('Accès refusé : école non autorisée');
    }
    if (parentId) {
      const ok = eleve.parentIds.some((pid) => pid.toString() === parentId);
      if (!ok) throw new ForbiddenException('Accès refusé : élève hors périmètre parent');
    }
  }

  private calculerMoyennesParMatiere(
    evals: Array<{ matiere: string; note: number; bareme: number; coefficient: number }>,
  ): MoyenneMatiere[] {
    const groupes = new Map<string, Array<{ noteSur20: number; coef: number }>>();

    for (const e of evals) {
      // Ramener systématiquement la note sur 20
      const noteSur20 = (e.note / e.bareme) * 20;
      if (!groupes.has(e.matiere)) groupes.set(e.matiere, []);
      groupes.get(e.matiere)!.push({ noteSur20, coef: e.coefficient });
    }

    return Array.from(groupes.entries()).map(([matiere, notes]) => {
      const sommePond = notes.reduce((acc, n) => acc + n.noteSur20 * n.coef, 0);
      const sommeCoef = notes.reduce((acc, n) => acc + n.coef, 0);
      const moyenne = sommeCoef > 0 ? sommePond / sommeCoef : 0;
      // Coef de la matière dans la moy générale = max coef trouvé pour cette matière
      // (convention CI : on retient le coef officiel défini pour la matière).
      const coefMatiere = Math.max(...notes.map((n) => n.coef));
      return {
        matiere,
        moyenne: Math.round(moyenne * 100) / 100,
        coefficient: coefMatiere,
        notes: notes.length,
      };
    }).sort((a, b) => a.matiere.localeCompare(b.matiere));
  }

  private calculerMoyenneGenerale(parMatiere: MoyenneMatiere[]): number {
    const sommePond = parMatiere.reduce((acc, m) => acc + m.moyenne * m.coefficient, 0);
    const sommeCoef = parMatiere.reduce((acc, m) => acc + m.coefficient, 0);
    if (sommeCoef === 0) return 0;
    return Math.round((sommePond / sommeCoef) * 100) / 100;
  }

  private async calculerRangSection(
    sectionId: string,
    ecoleId: string,
    anneeScol: string,
    trimestre: Trimestre,
  ): Promise<Array<{ eleveId: string; moyenne: number; rang: number }>> {
    // 1. Tous les élèves actifs de la section
    const eleves = await this.eleveModel
      .find({
        ecoleId:   new Types.ObjectId(ecoleId),
        sectionId: new Types.ObjectId(sectionId),
        actif:     true,
      })
      .select('_id')
      .lean()
      .exec();
    if (eleves.length === 0) return [];

    // 2. Toutes les évaluations de la section sur le trimestre
    const evals = await this.evalModel
      .find({
        ecoleId:   new Types.ObjectId(ecoleId),
        sectionId: new Types.ObjectId(sectionId),
        anneeScol,
        trimestre,
      })
      .lean()
      .exec();

    // 3. Calcul moyenne par élève
    const moyennes = eleves.map((eleve) => {
      const evalsEleve = evals.filter((e) => e.eleveId.toString() === eleve._id.toString());
      const parMat = this.calculerMoyennesParMatiere(evalsEleve);
      return {
        eleveId: eleve._id.toString(),
        moyenne: this.calculerMoyenneGenerale(parMat),
      };
    });

    // 4. Tri décroissant + rang (méthode dense : ex-aequo partagent le rang)
    moyennes.sort((a, b) => b.moyenne - a.moyenne);
    let lastMoy: number | null = null;
    let rang = 0;
    return moyennes.map((m, idx) => {
      if (lastMoy === null || m.moyenne !== lastMoy) {
        rang = idx + 1;
        lastMoy = m.moyenne;
      }
      return { ...m, rang };
    });
  }
}
