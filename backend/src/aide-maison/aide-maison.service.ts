import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Acquis, AcquisDocument, NiveauMaitrise } from '../acquis/acquis.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import {
  Evaluation,
  EvaluationDocument,
} from '../evaluations/evaluation.schema';
import { Role } from '../common/enums/roles.enum';
import { SectionAccessService } from '../sections/section-access.service';
import {
  FeedbackAideMaison,
  FeedbackAideMaisonDocument,
  GuidePedagogique,
  GuidePedagogiqueDocument,
  RecommandationParentale,
  RecommandationParentaleDocument,
  SourceDiagnosticPedagogique,
  StatutFeedbackAideMaison,
  StatutGuidePedagogique,
  StatutRecommandationParentale,
} from './aide-maison.schema';
import { CreateGuideDto } from './dto/create-guide.dto';
import { FeedbackAideMaisonDto } from './dto/feedback-aide-maison.dto';

interface RequestUser {
  userId: string;
  roles: string[];
}

interface EleveScopeFields {
  _id: Types.ObjectId;
  ecoleId: Types.ObjectId;
  sectionId?: Types.ObjectId | null;
  parentIds?: Types.ObjectId[];
}

interface CandidateInput {
  eleveId: string;
  ecoleId: string;
  source: SourceDiagnosticPedagogique;
  domaine: string;
  matiere?: string | null;
  competence?: string | null;
  motif: string;
  scorePriorite: number;
}

type RecommandationWithGuide = RecommandationParentale & {
  _id: Types.ObjectId;
  guideId?: (GuidePedagogique & { _id: Types.ObjectId }) | Types.ObjectId | null;
};

@Injectable()
export class AideMaisonService {
  constructor(
    @InjectModel(GuidePedagogique.name)
    private guideModel: Model<GuidePedagogiqueDocument>,
    @InjectModel(RecommandationParentale.name)
    private recoModel: Model<RecommandationParentaleDocument>,
    @InjectModel(FeedbackAideMaison.name)
    private feedbackModel: Model<FeedbackAideMaisonDocument>,
    @InjectModel(Acquis.name) private acquisModel: Model<AcquisDocument>,
    @InjectModel(Evaluation.name) private evalModel: Model<EvaluationDocument>,
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    private sectionAccess: SectionAccessService,
  ) {}

  async createGuide(ecoleId: string, userId: string, dto: CreateGuideDto) {
    return this.guideModel.create({
      ecoleId: new Types.ObjectId(ecoleId),
      titre: dto.titre,
      domaine: dto.domaine ?? null,
      matiere: dto.matiere ?? null,
      competence: dto.competence ?? null,
      langue: dto.langue ?? 'FR',
      dureeMinutes: dto.dureeMinutes ?? 15,
      materiel: dto.materiel ?? [],
      objectifParent: dto.objectifParent,
      activites: dto.activites.map((a) => ({
        titre: a.titre,
        consigne: a.consigne,
        dureeMinutes: a.dureeMinutes ?? 10,
      })),
      statut: StatutGuidePedagogique.BROUILLON,
      creePar: new Types.ObjectId(userId),
      validePar: null,
      valideLe: null,
    });
  }

  async listGuides(ecoleId: string, statut?: StatutGuidePedagogique) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
    };
    if (statut) filter.statut = statut;
    return this.guideModel.find(filter).sort({ updatedAt: -1 }).lean().exec();
  }

  async validateGuide(id: string, ecoleId: string, userId: string) {
    const guide = await this.guideModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), ecoleId: new Types.ObjectId(ecoleId) },
        {
          $set: {
            statut: StatutGuidePedagogique.VALIDE,
            validePar: new Types.ObjectId(userId),
            valideLe: new Date(),
          },
        },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    if (!guide) throw new NotFoundException('Guide introuvable');
    return guide;
  }

  async runDiagnosticsForEleve(
    eleveId: string,
    ecoleId: string,
    user: RequestUser,
  ) {
    await this.assertAccesEleve(eleveId, ecoleId, user);
    const [acquis, evaluations] = await Promise.all([
      this.acquisModel
        .find({
          ecoleId: new Types.ObjectId(ecoleId),
          eleveId: new Types.ObjectId(eleveId),
        })
        .sort({ updatedAt: -1 })
        .lean()
        .exec(),
      this.evalModel
        .find({
          ecoleId: new Types.ObjectId(ecoleId),
          eleveId: new Types.ObjectId(eleveId),
        })
        .sort({ dateEval: -1 })
        .lean()
        .exec(),
    ]);

    const candidates = [
      ...this.buildAcquisCandidates(ecoleId, eleveId, acquis),
      ...this.buildEvaluationCandidates(ecoleId, eleveId, evaluations),
    ];
    const saved = [];
    for (const candidate of candidates) {
      saved.push(await this.upsertCandidate(candidate));
    }
    return {
      eleveId,
      candidates: saved,
      total: saved.length,
      generatedAt: new Date().toISOString(),
    };
  }

  async listRecommendations(
    ecoleId: string,
    user: RequestUser,
    eleveId?: string,
    statut?: StatutRecommandationParentale,
  ) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
    };
    if (eleveId) {
      await this.assertAccesEleve(eleveId, ecoleId, user);
      filter.eleveId = new Types.ObjectId(eleveId);
    } else {
      await this.applySectionScopeFilter(filter, ecoleId, user);
    }
    if (statut) filter.statut = statut;
    return this.recoModel
      .find(filter)
      .populate('guideId')
      .sort({ scorePriorite: -1, updatedAt: -1 })
      .lean()
      .exec();
  }

  async validateRecommendation(
    id: string,
    ecoleId: string,
    userId: string,
    publish = false,
  ) {
    const reco = await this.recoModel
      .findOne({ _id: new Types.ObjectId(id), ecoleId: new Types.ObjectId(ecoleId) })
      .lean()
      .exec();
    if (!reco) throw new NotFoundException('Recommandation introuvable');
    if (!reco.guideId) {
      throw new BadRequestException('Aucun guide validé associé');
    }
    const guide = await this.guideModel
      .findOne({
        _id: reco.guideId,
        ecoleId: new Types.ObjectId(ecoleId),
        statut: StatutGuidePedagogique.VALIDE,
      })
      .lean()
      .exec();
    if (!guide) throw new BadRequestException('Guide non validé ou introuvable');

    return this.recoModel
      .findByIdAndUpdate(
        id,
        {
          $set: {
            statut: publish
              ? StatutRecommandationParentale.PUBLIEE
              : StatutRecommandationParentale.VALIDEE,
            validePar: new Types.ObjectId(userId),
            valideLe: new Date(),
            publieLe: publish ? new Date() : reco.publieLe,
            motifRefus: null,
          },
        },
        { returnDocument: 'after' },
      )
      .populate('guideId')
      .lean()
      .exec();
  }

  async publishRecommendation(id: string, ecoleId: string, userId: string) {
    return this.validateRecommendation(id, ecoleId, userId, true);
  }

  async refuseRecommendation(
    id: string,
    ecoleId: string,
    motif: string | null | undefined,
  ) {
    const reco = await this.recoModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), ecoleId: new Types.ObjectId(ecoleId) },
        {
          $set: {
            statut: StatutRecommandationParentale.REFUSEE,
            motifRefus: motif ?? null,
          },
        },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    if (!reco) throw new NotFoundException('Recommandation introuvable');
    return reco;
  }

  async listForParent(eleveId: string, ecoleId: string, parentId: string) {
    await this.assertParentEleve(eleveId, ecoleId, parentId);
    const recos = (await this.recoModel
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        eleveId: new Types.ObjectId(eleveId),
        statut: StatutRecommandationParentale.PUBLIEE,
        guideId: { $ne: null },
      })
      .populate('guideId')
      .sort({ publieLe: -1, updatedAt: -1 })
      .lean()
      .exec()) as RecommandationWithGuide[];

    const feedback = await this.feedbackModel
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        eleveId: new Types.ObjectId(eleveId),
        parentId: new Types.ObjectId(parentId),
        recommandationId: { $in: recos.map((r) => r._id) },
      })
      .lean()
      .exec();
    const feedbackByReco = new Map(
      feedback.map((f) => [f.recommandationId.toString(), f]),
    );

    return recos
      .map((reco) => {
        const guide = this.isPopulatedGuide(reco.guideId) ? reco.guideId : null;
        if (!guide) return null;
        return {
          _id: reco._id,
          domaine: reco.domaine,
          matiere: reco.matiere,
          competence: reco.competence,
          motifParent: this.toParentFriendlyMotif(reco),
          publieLe: reco.publieLe,
          guide: {
            _id: guide._id,
            titre: guide.titre,
            objectifParent: guide.objectifParent,
            dureeMinutes: guide.dureeMinutes,
            materiel: guide.materiel,
            langue: guide.langue,
            activites: guide.activites,
          },
          feedback: feedbackByReco.get(reco._id.toString()) ?? null,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }

  async recordFeedback(
    recommandationId: string,
    ecoleId: string,
    parentId: string,
    dto: FeedbackAideMaisonDto,
  ) {
    const reco = await this.recoModel
      .findOne({
        _id: new Types.ObjectId(recommandationId),
        ecoleId: new Types.ObjectId(ecoleId),
        statut: StatutRecommandationParentale.PUBLIEE,
      })
      .select('eleveId')
      .lean()
      .exec();
    if (!reco) throw new NotFoundException('Guide parent introuvable');
    await this.assertParentEleve(reco.eleveId.toString(), ecoleId, parentId);

    return this.feedbackModel
      .findOneAndUpdate(
        {
          ecoleId: new Types.ObjectId(ecoleId),
          recommandationId: new Types.ObjectId(recommandationId),
          parentId: new Types.ObjectId(parentId),
          statut: dto.statut,
        },
        {
          $set: {
            eleveId: reco.eleveId,
            commentaire: dto.commentaire ?? null,
          },
        },
        { upsert: true, returnDocument: 'after' },
      )
      .lean()
      .exec();
  }

  async impact(ecoleId: string) {
    const ecole = new Types.ObjectId(ecoleId);
    const [published, feedback] = await Promise.all([
      this.recoModel.countDocuments({
        ecoleId: ecole,
        statut: StatutRecommandationParentale.PUBLIEE,
      }),
      this.feedbackModel
        .aggregate<{ _id: StatutFeedbackAideMaison; total: number }>([
          { $match: { ecoleId: ecole } },
          { $group: { _id: '$statut', total: { $sum: 1 } } },
        ])
        .exec(),
    ]);
    const byStatus = Object.fromEntries(feedback.map((f) => [f._id, f.total]));
    return {
      guidesPublies: published,
      guidesVus: byStatus[StatutFeedbackAideMaison.VU] ?? 0,
      activitesTerminees: byStatus[StatutFeedbackAideMaison.TERMINE] ?? 0,
      guidesJugesUtiles: byStatus[StatutFeedbackAideMaison.UTILE] ?? 0,
      guidesDifficiles: byStatus[StatutFeedbackAideMaison.DIFFICILE] ?? 0,
      generatedAt: new Date().toISOString(),
    };
  }

  private buildAcquisCandidates(
    ecoleId: string,
    eleveId: string,
    acquis: Array<
      Acquis & {
        _id: Types.ObjectId;
        updatedAt?: Date;
      }
    >,
  ): CandidateInput[] {
    const grouped = new Map<string, typeof acquis>();
    for (const item of acquis) {
      if (item.niveau === NiveauMaitrise.ACQUIS) continue;
      const key = item.domaine ?? 'Compétences';
      grouped.set(key, [...(grouped.get(key) ?? []), item]);
    }
    return [...grouped.entries()].map(([domaine, items]) => {
      const nonEvalue = items.filter(
        (item) => item.niveau === NiveauMaitrise.NON_EVALUE,
      ).length;
      const enCours = items.length - nonEvalue;
      const main = items[0];
      return {
        ecoleId,
        eleveId,
        source: SourceDiagnosticPedagogique.ACQUIS,
        domaine,
        matiere: null,
        competence: main.competence,
        motif: `${items.length} compétence(s) à renforcer dans ${domaine} (${enCours} en cours, ${nonEvalue} non évaluée(s)).`,
        scorePriorite: Math.min(95, 45 + enCours * 12 + nonEvalue * 8),
      };
    });
  }

  private buildEvaluationCandidates(
    ecoleId: string,
    eleveId: string,
    evaluations: Array<Evaluation & { _id: Types.ObjectId }>,
  ): CandidateInput[] {
    const grouped = new Map<string, typeof evaluations>();
    for (const evaluation of evaluations) {
      grouped.set(evaluation.matiere, [
        ...(grouped.get(evaluation.matiere) ?? []),
        evaluation,
      ]);
    }
    const candidates: CandidateInput[] = [];
    for (const [matiere, rows] of grouped.entries()) {
      if (rows.length < 2) continue;
      const notesSur20 = rows.map((row) => (row.note / row.bareme) * 20);
      const moyenne =
        notesSur20.reduce((sum, note) => sum + note, 0) / notesSur20.length;
      const faibles = notesSur20.filter((note) => note < 10).length;
      if (faibles < 2 && moyenne >= 10) continue;
      candidates.push({
        ecoleId,
        eleveId,
        source: SourceDiagnosticPedagogique.EVALUATION,
        domaine: matiere,
        matiere,
        competence: null,
        motif: `${faibles} évaluation(s) sous 10/20 en ${matiere}; moyenne récente ${moyenne.toFixed(1)}/20.`,
        scorePriorite: Math.min(95, 55 + faibles * 12 + (moyenne < 8 ? 12 : 0)),
      });
    }
    return candidates;
  }

  private async upsertCandidate(candidate: CandidateInput) {
    const guide = await this.findBestGuide(candidate);
    const identity = {
      ecoleId: new Types.ObjectId(candidate.ecoleId),
      eleveId: new Types.ObjectId(candidate.eleveId),
      source: candidate.source,
      domaine: candidate.domaine,
      matiere: candidate.matiere ?? null,
      competence: candidate.competence ?? null,
      statut: {
        $in: [
          StatutRecommandationParentale.CANDIDATE,
          StatutRecommandationParentale.VALIDEE,
        ],
      },
    };
    const update = {
      $set: {
        motif: candidate.motif,
        scorePriorite: candidate.scorePriorite,
        guideId: guide?._id ?? null,
      },
      $setOnInsert: {
        ecoleId: new Types.ObjectId(candidate.ecoleId),
        eleveId: new Types.ObjectId(candidate.eleveId),
        source: candidate.source,
        domaine: candidate.domaine,
        matiere: candidate.matiere ?? null,
        competence: candidate.competence ?? null,
        statut: StatutRecommandationParentale.CANDIDATE,
        validePar: null,
        valideLe: null,
        publieLe: null,
        motifRefus: null,
      },
    };
    return this.recoModel
      .findOneAndUpdate(identity, update, { upsert: true, returnDocument: 'after' })
      .populate('guideId')
      .lean()
      .exec();
  }

  private async findBestGuide(candidate: CandidateInput) {
    const base = {
      ecoleId: new Types.ObjectId(candidate.ecoleId),
      statut: StatutGuidePedagogique.VALIDE,
    };
    const filters: Array<Record<string, unknown>> = [];
    if (candidate.competence) {
      filters.push({ ...base, competence: candidate.competence });
    }
    if (candidate.matiere) filters.push({ ...base, matiere: candidate.matiere });
    filters.push({ ...base, domaine: candidate.domaine });
    for (const filter of filters) {
      const guide = await this.guideModel.findOne(filter).lean().exec();
      if (guide) return guide;
    }
    return null;
  }

  private async assertAccesEleve(
    eleveId: string,
    ecoleId: string,
    user: RequestUser,
  ): Promise<EleveScopeFields> {
    const eleve = await this.eleveModel
      .findById(eleveId)
      .select('ecoleId sectionId parentIds')
      .lean()
      .exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');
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
    return eleve;
  }

  private async assertParentEleve(
    eleveId: string,
    ecoleId: string,
    parentId: string,
  ) {
    await this.assertAccesEleve(eleveId, ecoleId, {
      userId: parentId,
      roles: [Role.PARENT],
    });
  }

  private async applySectionScopeFilter(
    filter: Record<string, unknown>,
    ecoleId: string,
    user: RequestUser,
  ) {
    const sectionIds = await this.sectionAccess.getSectionIdsForUser(
      user.userId,
      user.roles,
      ecoleId,
    );
    if (sectionIds === null) return;
    if (sectionIds.length === 0) {
      filter.eleveId = { $in: [] };
      return;
    }
    const eleves = await this.eleveModel
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        sectionId: { $in: sectionIds.map((id) => new Types.ObjectId(id)) },
      })
      .select('_id')
      .lean()
      .exec();
    filter.eleveId = { $in: eleves.map((e) => e._id) };
  }

  private toParentFriendlyMotif(reco: RecommandationParentale): string {
    const target = reco.matiere ?? reco.domaine;
    if (reco.source === SourceDiagnosticPedagogique.EVALUATION) {
      return `Un petit entraînement en ${target} peut aider votre enfant à reprendre confiance.`;
    }
    return `Cette activité permet de pratiquer ${target} à la maison, à un rythme simple.`;
  }

  private isPopulatedGuide(
    value:
      | (GuidePedagogique & { _id: Types.ObjectId })
      | Types.ObjectId
      | null
      | undefined,
  ): value is GuidePedagogique & { _id: Types.ObjectId } {
    return Boolean(value) && !(value instanceof Types.ObjectId);
  }
}
