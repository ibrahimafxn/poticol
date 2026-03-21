import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type NiveauMaitrise = 'non_acquis' | 'en_cours' | 'acquis' | 'depasse';

export interface Acquis {
  _id: string;
  eleveId: string;
  competence: string;
  niveau: NiveauMaitrise;
  periode: string;
  enseignantId: string;
}

export interface SyntheseEleveRow {
  eleveId: string;
  prenom: string;
  nom: string;
  sectionId: string | null;
  acquis: number;
  enCours: number;
  nonAcquis: number;
  total: number;
  pct: number;
}

export interface SyntheseSection {
  eleves: SyntheseEleveRow[];
  totaux: { acquis: number; enCours: number; nonAcquis: number; total: number };
}

export interface UpsertAcquisDto {
  eleveId: string;
  competence: string;
  niveau: NiveauMaitrise;
  periode: string;
  ecoleId: string;
}

@Injectable({ providedIn: 'root' })
export class AcquisApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/acquis`;

  getByEleve(eleveId: string) {
    return this.http.get<Acquis[]>(`${this.base}/${eleveId}`);
  }

  upsert(dto: UpsertAcquisDto) {
    return this.http.post<Acquis>(this.base, dto);
  }

  getSyntheseSection(ecoleId: string, periode: string, sectionId?: string) {
    let url = `${this.base}/synthese-section?ecoleId=${ecoleId}&periode=${periode}`;
    if (sectionId) url += `&sectionId=${sectionId}`;
    return this.http.get<SyntheseSection>(url);
  }
}
