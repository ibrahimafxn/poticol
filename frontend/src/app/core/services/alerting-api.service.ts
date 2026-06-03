import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type Severite = 'critique' | 'avertissement' | 'info';
export type CategorieAnomalie = 'saas' | 'pedagogique' | 'couverture' | 'financier' | 'absenteisme';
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
  cible: { type: 'ecole' | 'drena' | 'systeme'; id: string | null; libelle: string };
  traitement: TraitementInfo | null;
}

export interface RapportAnomalies {
  anneeScol: string;
  genereLe: string;
  total: number;
  parSeverite: { critique: number; avertissement: number; info: number };
  parCategorie: {
    saas: number;
    pedagogique: number;
    couverture: number;
    financier: number;
    absenteisme: number;
  };
  parStatut: { actives: number; acquittees: number; resolues: number; ignorees: number };
  anomalies: Anomalie[];
}

@Injectable({ providedIn: 'root' })
export class AlertingApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/alerting`;

  getAnomalies(anneeScol: string) {
    const params = new HttpParams().set('anneeScol', anneeScol);
    return this.http.get<RapportAnomalies>(`${this.base}/anomalies`, { params });
  }

  traiter(anomalieId: string, statut: StatutTraitement, description: string, note?: string) {
    return this.http.post<{ anomalieId: string; statut: string }>(`${this.base}/traitement`, {
      anomalieId,
      statut,
      description,
      note,
    });
  }

  reouvrir(anomalieId: string) {
    return this.http.post<{ anomalieId: string; statut: string }>(
      `${this.base}/traitement/reouvrir`,
      { anomalieId },
    );
  }
}
