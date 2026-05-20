import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { School, SchoolDocument } from '../schools/school.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Role } from '../common/enums/roles.enum';
import { Evaluation, EvaluationDocument } from '../evaluations/evaluation.schema';
import { Frais, FraisDocument } from '../frais/frais.schema';

export type Severite = 'critique' | 'avertissement' | 'info';
export type CategorieAnomalie = 'saas' | 'pedagogique' | 'couverture' | 'financier';

export interface Anomalie {
  id: string;
  severite: Severite;
  categorie: CategorieAnomalie;
  type: string;
  titre: string;
  description: string;
  cible: { type: 'ecole' | 'drena' | 'systeme'; id: string | null; libelle: string };
}

const SEUIL_TRIAL_BIENTOT_JOURS = 7;
const SEUIL_RATIO_SUREFFECTIF   = 50;
const SEUIL_MOYENNE_FAIBLE      = 10;
const SEUIL_NOTES_MIN           = 10;
const SEUIL_RECOUVREMENT_FAIBLE = 50;

/**
 * Moteur de détection d'anomalies — transforme l'audit passif en veille
 * active. Les anomalies sont calculées à la volée sur l'état courant de
 * la base (pas de persistance) : elles reflètent donc toujours la réalité.
 */
@Injectable()
export class AlertingService {
  constructor(
    @InjectModel(School.name)     private schoolModel:     Model<SchoolDocument>,
    @InjectModel(Eleve.name)      private eleveModel:      Model<EleveDocument>,
    @InjectModel(User.name)       private userModel:       Model<UserDocument>,
    @InjectModel(Evaluation.name) private evaluationModel: Model<EvaluationDocument>,
    @InjectModel(Frais.name)      private fraisModel:      Model<FraisDocument>,
  ) {}

  async detecterAnomalies(anneeScol: string) {
    const ecoles = await this.schoolModel.find({}).lean<Array<Record<string, unknown>>>();

    // Comptages par école — en une passe d'agrégation chacun.
    const [elevesParEcole, enseignantsParEcole, notesParEcole, fraisParEcole] = await Promise.all([
      this.groupCount(this.eleveModel, { actif: true }, '$ecoleId'),
      this.groupCount(this.userModel, { roles: Role.ENSEIGNANT }, '$ecoleId'),
      this.evaluationModel.aggregate<{ _id: Types.ObjectId; moyenne: number; nb: number }>([
        { $match: { anneeScol } },
        { $group: {
            _id: '$ecoleId',
            moyenne: { $avg: { $multiply: [{ $divide: ['$note', '$bareme'] }, 20] } },
            nb: { $sum: 1 },
        } },
      ]),
      this.fraisModel.aggregate<{ _id: Types.ObjectId; du: number; paye: number }>([
        { $match: { anneeScol } },
        { $group: { _id: '$ecoleId', du: { $sum: '$montantDu' }, paye: { $sum: '$montantPaye' } } },
      ]),
    ]);

    const idxEleves      = new Map(elevesParEcole.map((r) => [r.id, r.count]));
    const idxEnseignants = new Map(enseignantsParEcole.map((r) => [r.id, r.count]));
    const idxNotes       = new Map(notesParEcole.map((r) => [r._id.toString(), r]));
    const idxFrais       = new Map(fraisParEcole.map((r) => [r._id.toString(), r]));

    const anomalies: Anomalie[] = [];
    const now = Date.now();
    const parRegion = new Map<string, number>();

    for (const ec of ecoles) {
      const id     = String(ec._id);
      const nom    = String(ec.nom ?? 'École');
      const statut = String(ec.statut ?? '');
      const region = (ec.regionDrena as string) ?? 'Non renseignée';
      parRegion.set(region, (parRegion.get(region) ?? 0) + 1);

      const cibleEcole = { type: 'ecole' as const, id, libelle: nom };

      // ── SaaS — cycle de vie ──────────────────────────────────────────────
      if (statut === 'trial' && ec.trialEndsAt) {
        const fin = new Date(ec.trialEndsAt as string).getTime();
        const joursRestants = Math.ceil((fin - now) / 86_400_000);
        if (joursRestants < 0) {
          anomalies.push({
            id: `TRIAL_EXPIRE:${id}`, severite: 'critique', categorie: 'saas',
            type: 'TRIAL_EXPIRE', titre: 'Période d\'essai expirée',
            description: `L'essai de « ${nom} » a expiré il y a ${-joursRestants} jour(s) — l'établissement n'est toujours pas activé.`,
            cible: cibleEcole,
          });
        } else if (joursRestants <= SEUIL_TRIAL_BIENTOT_JOURS) {
          anomalies.push({
            id: `TRIAL_BIENTOT:${id}`, severite: 'avertissement', categorie: 'saas',
            type: 'TRIAL_EXPIRE_BIENTOT', titre: 'Période d\'essai bientôt terminée',
            description: `L'essai de « ${nom} » se termine dans ${joursRestants} jour(s).`,
            cible: cibleEcole,
          });
        }
      }

      if (ec.adminCompteActif === false) {
        anomalies.push({
          id: `ADMIN_INACTIF:${id}`, severite: 'info', categorie: 'saas',
          type: 'ADMIN_INACTIF', titre: 'Compte administrateur non activé',
          description: `« ${nom} » n'a pas encore de compte administrateur actif.`,
          cible: cibleEcole,
        });
      }

      const nbEleves      = idxEleves.get(id) ?? 0;
      const nbEnseignants = idxEnseignants.get(id) ?? 0;

      if (statut !== 'suspended' && nbEleves === 0) {
        anomalies.push({
          id: `SANS_ELEVES:${id}`, severite: 'avertissement', categorie: 'saas',
          type: 'ECOLE_SANS_ELEVES', titre: 'Onboarding bloqué — aucun élève',
          description: `« ${nom} » est enregistrée mais ne compte aucun élève. L'import en masse n'a probablement pas été fait.`,
          cible: cibleEcole,
        });
      }
      if (statut !== 'suspended' && nbEnseignants === 0) {
        anomalies.push({
          id: `SANS_ENSEIGNANT:${id}`, severite: 'avertissement', categorie: 'saas',
          type: 'ECOLE_SANS_ENSEIGNANT', titre: 'Aucun enseignant',
          description: `« ${nom} » n'a aucun compte enseignant.`,
          cible: cibleEcole,
        });
      }

      // ── Couverture — sureffectif ─────────────────────────────────────────
      if (nbEnseignants > 0) {
        const ratio = nbEleves / nbEnseignants;
        if (ratio > SEUIL_RATIO_SUREFFECTIF) {
          anomalies.push({
            id: `SUREFFECTIF:${id}`, severite: 'avertissement', categorie: 'couverture',
            type: 'SUREFFECTIF', titre: 'Sureffectif',
            description: `« ${nom} » affiche ${Math.round(ratio)} élèves par enseignant (seuil : ${SEUIL_RATIO_SUREFFECTIF}).`,
            cible: cibleEcole,
          });
        }
      }

      // ── Pédagogique — performance ────────────────────────────────────────
      const notes = idxNotes.get(id);
      if (notes && notes.nb >= SEUIL_NOTES_MIN && notes.moyenne < SEUIL_MOYENNE_FAIBLE) {
        anomalies.push({
          id: `PERF_FAIBLE:${id}`, severite: 'critique', categorie: 'pedagogique',
          type: 'PERFORMANCE_FAIBLE', titre: 'Performance académique faible',
          description: `Moyenne générale de « ${nom} » : ${notes.moyenne.toFixed(1)}/20 (sur ${notes.nb} notes).`,
          cible: cibleEcole,
        });
      }

      // ── Financier — recouvrement ─────────────────────────────────────────
      const frais = idxFrais.get(id);
      if (frais && frais.du > 0) {
        const taux = (frais.paye / frais.du) * 100;
        if (taux < SEUIL_RECOUVREMENT_FAIBLE) {
          anomalies.push({
            id: `RECOUVREMENT:${id}`, severite: 'avertissement', categorie: 'financier',
            type: 'RECOUVREMENT_FAIBLE', titre: 'Recouvrement faible',
            description: `« ${nom} » n'a recouvré que ${taux.toFixed(0)} % des frais dus.`,
            cible: cibleEcole,
          });
        }
      }
    }

    // ── Couverture — déserts scolaires (par DRENA) ─────────────────────────
    for (const [region, count] of parRegion) {
      if (region !== 'Non renseignée' && count < 2) {
        anomalies.push({
          id: `DESERT:${region}`, severite: 'info', categorie: 'couverture',
          type: 'DESERT_SCOLAIRE', titre: 'Désert scolaire',
          description: `La DRENA « ${region} » ne compte que ${count} établissement(s) connecté(s).`,
          cible: { type: 'drena', id: null, libelle: region },
        });
      }
    }

    // Tri : critique → avertissement → info
    const ordre: Record<Severite, number> = { critique: 0, avertissement: 1, info: 2 };
    anomalies.sort((a, b) => ordre[a.severite] - ordre[b.severite]);

    return {
      anneeScol,
      genereLe: new Date().toISOString(),
      total: anomalies.length,
      parSeverite: {
        critique:      anomalies.filter((a) => a.severite === 'critique').length,
        avertissement: anomalies.filter((a) => a.severite === 'avertissement').length,
        info:          anomalies.filter((a) => a.severite === 'info').length,
      },
      parCategorie: {
        saas:        anomalies.filter((a) => a.categorie === 'saas').length,
        pedagogique: anomalies.filter((a) => a.categorie === 'pedagogique').length,
        couverture:  anomalies.filter((a) => a.categorie === 'couverture').length,
        financier:   anomalies.filter((a) => a.categorie === 'financier').length,
      },
      anomalies,
    };
  }

  /** Comptage groupé générique → [{ id, count }]. */
  private async groupCount(
    model: Model<EleveDocument> | Model<UserDocument>,
    match: Record<string, unknown>,
    groupField: string,
  ): Promise<Array<{ id: string; count: number }>> {
    const rows = await (model as Model<EleveDocument>).aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: match },
      { $group: { _id: groupField, count: { $sum: 1 } } },
    ]);
    return rows.map((r) => ({ id: r._id?.toString() ?? '', count: r.count }));
  }
}
