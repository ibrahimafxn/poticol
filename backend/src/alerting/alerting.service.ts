import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { School, SchoolDocument } from '../schools/school.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Role } from '../common/enums/roles.enum';
import {
  Evaluation,
  EvaluationDocument,
} from '../evaluations/evaluation.schema';
import { Frais, FraisDocument } from '../frais/frais.schema';
import {
  Presence,
  PresenceDocument,
  StatutPresence,
} from '../presences/presence.schema';
import {
  AlerteTraitement,
  AlerteTraitementDocument,
} from './alerte-traitement.schema';

export type Severite = 'critique' | 'avertissement' | 'info';
export type CategorieAnomalie =
  | 'saas'
  | 'pedagogique'
  | 'couverture'
  | 'financier'
  | 'absenteisme';
export type StatutTraitement = 'acquittee' | 'resolue' | 'ignoree';

export interface TraitementInfo {
  statut: StatutTraitement;
  acteurEmail: string;
  note: string | null;
  traiteLe: string;
}

export interface Anomalie {
  id: string;
  severite: Severite;
  categorie: CategorieAnomalie;
  type: string;
  titre: string;
  description: string;
  cible: {
    type: 'ecole' | 'drena' | 'systeme';
    id: string | null;
    libelle: string;
  };
  /** Décision humaine en cours sur cette anomalie (null = active). */
  traitement: TraitementInfo | null;
}

const SEUIL_TRIAL_BIENTOT_JOURS = 7;
const SEUIL_RATIO_SUREFFECTIF = 50;
const SEUIL_MOYENNE_FAIBLE = 10;
const SEUIL_NOTES_MIN = 10;
const SEUIL_RECOUVREMENT_FAIBLE = 50;

/**
 * Moteur de détection d'anomalies — transforme l'audit passif en veille
 * active. Les anomalies sont calculées à la volée sur l'état courant de
 * la base (pas de persistance) : elles reflètent donc toujours la réalité.
 */
@Injectable()
export class AlertingService {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Evaluation.name)
    private evaluationModel: Model<EvaluationDocument>,
    @InjectModel(Frais.name) private fraisModel: Model<FraisDocument>,
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
    @InjectModel(AlerteTraitement.name)
    private traitementModel: Model<AlerteTraitementDocument>,
  ) {}

  async detecterAnomalies(anneeScol: string) {
    const ecoles = await this.schoolModel
      .find({})
      .lean<Array<Record<string, unknown>>>();

    // Comptages par école — en une passe d'agrégation chacun.
    const [elevesParEcole, enseignantsParEcole, notesParEcole, fraisParEcole] =
      await Promise.all([
        this.groupCount(this.eleveModel, { actif: true }, '$ecoleId'),
        this.groupCount(this.userModel, { roles: Role.ENSEIGNANT }, '$ecoleId'),
        this.evaluationModel.aggregate<{
          _id: Types.ObjectId;
          moyenne: number;
          nb: number;
        }>([
          { $match: { anneeScol } },
          {
            $group: {
              _id: '$ecoleId',
              moyenne: {
                $avg: { $multiply: [{ $divide: ['$note', '$bareme'] }, 20] },
              },
              nb: { $sum: 1 },
            },
          },
        ]),
        this.fraisModel.aggregate<{
          _id: Types.ObjectId;
          du: number;
          paye: number;
        }>([
          { $match: { anneeScol } },
          {
            $group: {
              _id: '$ecoleId',
              du: { $sum: '$montantDu' },
              paye: { $sum: '$montantPaye' },
            },
          },
        ]),
      ]);

    const idxEleves = new Map(elevesParEcole.map((r) => [r.id, r.count]));
    const idxEnseignants = new Map(
      enseignantsParEcole.map((r) => [r.id, r.count]),
    );
    const idxNotes = new Map(notesParEcole.map((r) => [r._id.toString(), r]));
    const idxFrais = new Map(fraisParEcole.map((r) => [r._id.toString(), r]));
    const idxEcoles = new Map(ecoles.map((ec) => [String(ec._id), ec]));

    const anomaliesBrutes: Array<Omit<Anomalie, 'traitement'>> = [];
    const now = Date.now();
    const parRegion = new Map<string, number>();

    for (const ec of ecoles) {
      const id = String(ec._id);
      const nom = String(ec.nom ?? 'École');
      const statut = String(ec.statut ?? '');
      const region = (ec.regionDrena as string) ?? 'Non renseignée';
      parRegion.set(region, (parRegion.get(region) ?? 0) + 1);

      const cibleEcole = { type: 'ecole' as const, id, libelle: nom };

      // ── SaaS — cycle de vie ──────────────────────────────────────────────
      if (statut === 'trial' && ec.trialEndsAt) {
        const fin = new Date(ec.trialEndsAt as string).getTime();
        const joursRestants = Math.ceil((fin - now) / 86_400_000);
        if (joursRestants < 0) {
          anomaliesBrutes.push({
            id: `TRIAL_EXPIRE:${id}`,
            severite: 'critique',
            categorie: 'saas',
            type: 'TRIAL_EXPIRE',
            titre: "Période d'essai expirée",
            description: `L'essai de « ${nom} » a expiré il y a ${-joursRestants} jour(s) — l'établissement n'est toujours pas activé.`,
            cible: cibleEcole,
          });
        } else if (joursRestants <= SEUIL_TRIAL_BIENTOT_JOURS) {
          anomaliesBrutes.push({
            id: `TRIAL_BIENTOT:${id}`,
            severite: 'avertissement',
            categorie: 'saas',
            type: 'TRIAL_EXPIRE_BIENTOT',
            titre: "Période d'essai bientôt terminée",
            description: `L'essai de « ${nom} » se termine dans ${joursRestants} jour(s).`,
            cible: cibleEcole,
          });
        }
      }

      if (ec.adminCompteActif === false) {
        anomaliesBrutes.push({
          id: `ADMIN_INACTIF:${id}`,
          severite: 'info',
          categorie: 'saas',
          type: 'ADMIN_INACTIF',
          titre: 'Compte administrateur non activé',
          description: `« ${nom} » n'a pas encore de compte administrateur actif.`,
          cible: cibleEcole,
        });
      }

      const nbEleves = idxEleves.get(id) ?? 0;
      const nbEnseignants = idxEnseignants.get(id) ?? 0;

      if (statut !== 'suspended' && nbEleves === 0) {
        anomaliesBrutes.push({
          id: `SANS_ELEVES:${id}`,
          severite: 'avertissement',
          categorie: 'saas',
          type: 'ECOLE_SANS_ELEVES',
          titre: 'Onboarding bloqué — aucun élève',
          description: `« ${nom} » est enregistrée mais ne compte aucun élève. L'import en masse n'a probablement pas été fait.`,
          cible: cibleEcole,
        });
      }
      if (statut !== 'suspended' && nbEnseignants === 0) {
        anomaliesBrutes.push({
          id: `SANS_ENSEIGNANT:${id}`,
          severite: 'avertissement',
          categorie: 'saas',
          type: 'ECOLE_SANS_ENSEIGNANT',
          titre: 'Aucun enseignant',
          description: `« ${nom} » n'a aucun compte enseignant.`,
          cible: cibleEcole,
        });
      }

      // ── Couverture — sureffectif ─────────────────────────────────────────
      if (nbEnseignants > 0) {
        const ratio = nbEleves / nbEnseignants;
        if (ratio > SEUIL_RATIO_SUREFFECTIF) {
          anomaliesBrutes.push({
            id: `SUREFFECTIF:${id}`,
            severite: 'avertissement',
            categorie: 'couverture',
            type: 'SUREFFECTIF',
            titre: 'Sureffectif',
            description: `« ${nom} » affiche ${Math.round(ratio)} élèves par enseignant (seuil : ${SEUIL_RATIO_SUREFFECTIF}).`,
            cible: cibleEcole,
          });
        }
      }

      // ── Pédagogique — performance ────────────────────────────────────────
      const notes = idxNotes.get(id);
      if (
        notes &&
        notes.nb >= SEUIL_NOTES_MIN &&
        notes.moyenne < SEUIL_MOYENNE_FAIBLE
      ) {
        anomaliesBrutes.push({
          id: `PERF_FAIBLE:${id}`,
          severite: 'critique',
          categorie: 'pedagogique',
          type: 'PERFORMANCE_FAIBLE',
          titre: 'Performance académique faible',
          description: `Moyenne générale de « ${nom} » : ${notes.moyenne.toFixed(1)}/20 (sur ${notes.nb} notes).`,
          cible: cibleEcole,
        });
      }

      // ── Financier — recouvrement ─────────────────────────────────────────
      const frais = idxFrais.get(id);
      if (frais && frais.du > 0) {
        const taux = (frais.paye / frais.du) * 100;
        if (taux < SEUIL_RECOUVREMENT_FAIBLE) {
          anomaliesBrutes.push({
            id: `RECOUVREMENT:${id}`,
            severite: 'avertissement',
            categorie: 'financier',
            type: 'RECOUVREMENT_FAIBLE',
            titre: 'Recouvrement faible',
            description: `« ${nom} » n'a recouvré que ${taux.toFixed(0)} % des frais dus.`,
            cible: cibleEcole,
          });
        }
      }
    }

    // ── Couverture — déserts scolaires (par DRENA) ─────────────────────────
    for (const [region, count] of parRegion) {
      if (region !== 'Non renseignée' && count < 2) {
        anomaliesBrutes.push({
          id: `DESERT:${region}`,
          severite: 'info',
          categorie: 'couverture',
          type: 'DESERT_SCOLAIRE',
          titre: 'Désert scolaire',
          description: `La DRENA « ${region} » ne compte que ${count} établissement(s) connecté(s).`,
          cible: { type: 'drena', id: null, libelle: region },
        });
      }
    }

    const depuis = new Date();
    depuis.setDate(depuis.getDate() - 30);
    const absencesAnormales = await this.presenceModel.aggregate<{
      _id: { eleveId: Types.ObjectId; ecoleId: Types.ObjectId };
      absences: number;
      joursSemaine: number[];
    }>([
      { $match: { statut: StatutPresence.ABSENT, date: { $gte: depuis } } },
      {
        $group: {
          _id: { eleveId: '$eleveId', ecoleId: '$ecoleId' },
          absences: { $sum: 1 },
          joursSemaine: { $addToSet: { $dayOfWeek: '$date' } },
        },
      },
      { $match: { absences: { $gte: 5 } } },
      { $sort: { absences: -1 } },
      { $limit: 200 },
    ]);
    for (const item of absencesAnormales) {
      const ecoleId = item._id.ecoleId.toString();
      const school = idxEcoles.get(ecoleId);
      if (!school) continue;
      const joursLabel =
        item.joursSemaine.length === 1
          ? `, toujours le même jour de semaine (${item.joursSemaine[0]})`
          : '';
      anomaliesBrutes.push({
        id: `ABSENCE_ANORMALE:${item._id.eleveId.toString()}`,
        severite: item.absences >= 8 ? 'critique' : 'avertissement',
        categorie: 'absenteisme',
        type: 'ABSENCES_ANORMALES',
        titre: 'Absences anormales',
        description: `Un élève de « ${String(school.nom ?? 'École')} » cumule ${item.absences} absences sur 30 jours${joursLabel}. Une vérification humaine est requise.`,
        cible: {
          type: 'ecole',
          id: ecoleId,
          libelle: String(school.nom ?? 'École'),
        },
      });
    }

    // ── Attache le traitement humain à chaque anomalie ─────────────────────
    // Un traitement n'est valide que si la description figée correspond
    // encore : sinon la situation a évolué et l'anomalie redevient active.
    const traitements = await this.traitementModel
      .find({ anomalieId: { $in: anomaliesBrutes.map((a) => a.id) } })
      .lean();
    const idxTraitement = new Map(
      traitements.map((t) => {
        const rec = t as unknown as Record<string, unknown>;
        return [String(rec['anomalieId']), rec];
      }),
    );
    const perimes: string[] = [];

    const anomalies: Anomalie[] = anomaliesBrutes.map((a) => {
      const t = idxTraitement.get(a.id);
      if (!t || t['descriptionTraitee'] !== a.description) {
        if (t) perimes.push(a.id); // traitement périmé — à purger
        return { ...a, traitement: null };
      }
      return {
        ...a,
        traitement: {
          statut: t['statut'] as StatutTraitement,
          acteurEmail: String(t['acteurEmail']),
          note: (t['note'] as string) ?? null,
          traiteLe: new Date(t['traiteLe'] as string).toISOString(),
        },
      };
    });

    // Purge silencieuse des traitements devenus périmés.
    if (perimes.length > 0) {
      await this.traitementModel.deleteMany({ anomalieId: { $in: perimes } });
    }

    // Tri : critique → avertissement → info
    const ordre: Record<Severite, number> = {
      critique: 0,
      avertissement: 1,
      info: 2,
    };
    anomalies.sort((a, b) => ordre[a.severite] - ordre[b.severite]);

    const estActive = (a: Anomalie) =>
      !a.traitement || a.traitement.statut === 'acquittee';

    return {
      anneeScol,
      genereLe: new Date().toISOString(),
      total: anomalies.length,
      parSeverite: {
        critique: anomalies.filter(
          (a) => estActive(a) && a.severite === 'critique',
        ).length,
        avertissement: anomalies.filter(
          (a) => estActive(a) && a.severite === 'avertissement',
        ).length,
        info: anomalies.filter((a) => estActive(a) && a.severite === 'info')
          .length,
      },
      parCategorie: {
        saas: anomalies.filter((a) => estActive(a) && a.categorie === 'saas')
          .length,
        pedagogique: anomalies.filter(
          (a) => estActive(a) && a.categorie === 'pedagogique',
        ).length,
        couverture: anomalies.filter(
          (a) => estActive(a) && a.categorie === 'couverture',
        ).length,
        financier: anomalies.filter(
          (a) => estActive(a) && a.categorie === 'financier',
        ).length,
        absenteisme: anomalies.filter(
          (a) => estActive(a) && a.categorie === 'absenteisme',
        ).length,
      },
      parStatut: {
        actives: anomalies.filter((a) => !a.traitement).length,
        acquittees: anomalies.filter(
          (a) => a.traitement?.statut === 'acquittee',
        ).length,
        resolues: anomalies.filter((a) => a.traitement?.statut === 'resolue')
          .length,
        ignorees: anomalies.filter((a) => a.traitement?.statut === 'ignoree')
          .length,
      },
      anomalies,
    };
  }

  /**
   * Enregistre la décision humaine sur une anomalie (upsert). La
   * description courante est figée pour détecter une péremption ultérieure.
   */
  async traiter(input: {
    anomalieId: string;
    statut: StatutTraitement;
    note?: string | null;
    description: string;
    acteurEmail: string;
    acteurId: string;
  }) {
    if (!['acquittee', 'resolue', 'ignoree'].includes(input.statut)) {
      throw new BadRequestException('Statut de traitement invalide.');
    }
    if (!input.anomalieId || !input.description) {
      throw new BadRequestException('anomalieId et description sont requis.');
    }
    await this.traitementModel.updateOne(
      { anomalieId: input.anomalieId },
      {
        $set: {
          statut: input.statut,
          note: input.note ?? null,
          descriptionTraitee: input.description,
          acteurEmail: input.acteurEmail,
          acteurId: input.acteurId,
          traiteLe: new Date(),
        },
      },
      { upsert: true },
    );
    return { anomalieId: input.anomalieId, statut: input.statut };
  }

  /** Rouvre une anomalie : supprime sa décision de traitement. */
  async reouvrir(anomalieId: string) {
    if (!anomalieId) throw new BadRequestException('anomalieId requis.');
    await this.traitementModel.deleteOne({ anomalieId });
    return { anomalieId, statut: 'active' };
  }

  /** Comptage groupé générique → [{ id, count }]. */
  private async groupCount(
    model: Model<EleveDocument> | Model<UserDocument>,
    match: Record<string, unknown>,
    groupField: string,
  ): Promise<Array<{ id: string; count: number }>> {
    const rows = await (model as Model<EleveDocument>).aggregate<{
      _id: Types.ObjectId;
      count: number;
    }>([
      { $match: match },
      { $group: { _id: groupField, count: { $sum: 1 } } },
    ]);
    return rows.map((r) => ({ id: r._id?.toString() ?? '', count: r.count }));
  }
}
