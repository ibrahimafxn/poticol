import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type StatutFeedbackAideMaison = 'vu' | 'termine' | 'utile' | 'difficile';
export type StatutGuidePedagogique = 'brouillon' | 'valide' | 'archive';
export type StatutRecommandationParentale = 'candidate' | 'validee' | 'publiee' | 'refusee';
export type AssistantIaObjectif =
  | 'aide_parent'
  | 'analyse_bulletin'
  | 'plan_etude'
  | 'resume_enseignant'
  | 'priorites_direction';

export interface ActiviteMaison {
  titre: string;
  consigne: string;
  dureeMinutes: number;
}

export interface GuideParent {
  _id: string;
  titre: string;
  objectifParent: string;
  dureeMinutes: number;
  materiel: string[];
  langue: string;
  activites: ActiviteMaison[];
}

export interface FeedbackAideMaison {
  _id: string;
  statut: StatutFeedbackAideMaison;
  commentaire: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface RecommandationParent {
  _id: string;
  domaine: string;
  matiere: string | null;
  competence: string | null;
  motifParent: string;
  publieLe: string | null;
  guide: GuideParent;
  feedback: FeedbackAideMaison | null;
}

export interface GuidePedagogiquePayload {
  titre: string;
  domaine?: string | null;
  matiere?: string | null;
  competence?: string | null;
  langue?: string;
  dureeMinutes?: number;
  materiel?: string[];
  objectifParent: string;
  activites: ActiviteMaison[];
}

export interface GuidePedagogique extends GuidePedagogiquePayload {
  _id: string;
  statut: StatutGuidePedagogique;
}

export interface RecommandationStaff {
  _id: string;
  eleveId: string;
  domaine: string;
  matiere: string | null;
  competence: string | null;
  motif: string;
  scorePriorite: number;
  statut: StatutRecommandationParentale;
  guideId: GuidePedagogique | string | null;
}

export interface ImpactAideMaison {
  guidesPublies: number;
  guidesVus: number;
  activitesTerminees: number;
  guidesJugesUtiles: number;
  guidesDifficiles: number;
  generatedAt: string;
}

export interface AssistantIaResponseBody {
  resume: string;
  forces: string[];
  pointsAttention: string[];
  conseilsParent: Array<{
    titre: string;
    action: string;
    dureeMinutes: number;
    frequence: string;
    materiel: string[];
  }>;
  planEtude7Jours: Array<{
    jour: string;
    activite: string;
    dureeMinutes: number;
  }>;
  alertes: Array<{
    niveau: string;
    message: string;
    actionRecommandee: string;
  }>;
  prochainsPas: Array<{
    acteur: 'enseignant' | 'direction' | 'parent' | string;
    action: string;
    echeance: string;
    critereReussite: string;
  }>;
  preuvesUtilisees: string[];
  messageParentPret: string;
  brouillonGuide?: {
    titre: string;
    objectifParent: string;
    dureeMinutes: number;
    materiel: string[];
    activites: ActiviteMaison[];
  };
  limites: string[];
}

export interface AssistantIaResponse {
  eleveId: string;
  objectif: AssistantIaObjectif;
  generatedAt: string;
  provider: string;
  externalCall: boolean;
  configured: boolean;
  reponse: AssistantIaResponseBody;
}

@Injectable({ providedIn: 'root' })
export class AideMaisonApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/aide-maison`;

  getForParent(eleveId: string) {
    return this.http.get<RecommandationParent[]>(`${this.base}/parent/${eleveId}`);
  }

  recordFeedback(recommandationId: string, statut: StatutFeedbackAideMaison, commentaire?: string) {
    return this.http.post<FeedbackAideMaison>(`${this.base}/feedback/${recommandationId}`, {
      statut,
      commentaire: commentaire ?? null,
    });
  }

  listGuides(statut?: StatutGuidePedagogique) {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    return this.http.get<GuidePedagogique[]>(`${this.base}/guides`, { params });
  }

  createGuide(payload: GuidePedagogiquePayload) {
    return this.http.post<GuidePedagogique>(`${this.base}/guides`, payload);
  }

  validateGuide(id: string) {
    return this.http.post<GuidePedagogique>(`${this.base}/guides/${id}/validate`, {});
  }

  runDiagnostic(eleveId: string) {
    return this.http.post<{ total: number; candidates: RecommandationStaff[] }>(
      `${this.base}/diagnostics/${eleveId}/run`,
      {},
    );
  }

  listRecommendations(eleveId?: string, statut?: StatutRecommandationParentale) {
    let params = new HttpParams();
    if (eleveId) params = params.set('eleveId', eleveId);
    if (statut) params = params.set('statut', statut);
    return this.http.get<RecommandationStaff[]>(`${this.base}/recommandations`, { params });
  }

  validateRecommendation(id: string) {
    return this.http.post<RecommandationStaff>(`${this.base}/recommandations/${id}/validate`, {});
  }

  publishRecommendation(id: string) {
    return this.http.post<RecommandationStaff>(`${this.base}/recommandations/${id}/publish`, {});
  }

  refuseRecommendation(id: string, motif?: string) {
    return this.http.post<RecommandationStaff>(`${this.base}/recommandations/${id}/refuse`, {
      motif: motif ?? null,
    });
  }

  impact() {
    return this.http.get<ImpactAideMaison>(`${this.base}/impact`);
  }

  assistantIa(eleveId: string, payload: { objectif: AssistantIaObjectif; question?: string }) {
    return this.http.post<AssistantIaResponse>(`${this.base}/assistant-ia/${eleveId}`, payload);
  }
}
