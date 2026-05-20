import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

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

export interface RapportAnomalies {
  anneeScol: string;
  genereLe: string;
  total: number;
  parSeverite: { critique: number; avertissement: number; info: number };
  parCategorie: { saas: number; pedagogique: number; couverture: number; financier: number };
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
}
