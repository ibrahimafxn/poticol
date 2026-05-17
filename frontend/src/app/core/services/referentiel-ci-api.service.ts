import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import type { NiveauSection, CycleScolaire } from './sections-api.service';

export type SerieLycee =
  | 'A1' | 'A2' | 'C' | 'D' | 'E' | 'TI' | 'TG'
  | 'PRO_COMPTA' | 'PRO_COMMERCE' | 'PRO_SECRETARIAT' | 'PRO_INDUSTRIEL';

export const SERIE_LABELS: Record<SerieLycee, string> = {
  A1: 'A1 — Lettres-Maths',
  A2: 'A2 — Lettres-Langues',
  C:  'C — Maths-Physique',
  D:  'D — Sciences Expérimentales',
  E:  'E — Maths-Technique',
  TI: 'T — Industriel',
  TG: 'T — Gestion',
  PRO_COMPTA:      'Pro — Comptabilité',
  PRO_COMMERCE:    'Pro — Commerce',
  PRO_SECRETARIAT: 'Pro — Secrétariat',
  PRO_INDUSTRIEL:  'Pro — Industriel',
};

export const CYCLE_LABELS: Record<CycleScolaire, string> = {
  maternelle: 'Préscolaire / Maternelle',
  primaire:   'Primaire (CP1 → CM2)',
  college:    'Collège (6e → 3e)',
  lycee:      'Lycée (2nde → Tle)',
};

export interface MatiereProgramme {
  code: string;
  libelle: string;
  coefficient: number;
  horaireHebdo?: number;
  obligatoire: boolean;
}

export interface ProgrammeOfficiel {
  niveau: NiveauSection;
  serie?: SerieLycee | null;
  domaines?: string[];
  matieres: MatiereProgramme[];
}

export interface EcoleProgramme {
  _id?: string;
  ecoleId: string;
  niveau: NiveauSection;
  serie?: SerieLycee | null;
  matieres: MatiereProgramme[];
  domaines: string[];
  customise: boolean;
}

export interface UpsertProgrammeDto {
  niveau: NiveauSection;
  serie?: SerieLycee | null;
  matieres: MatiereProgramme[];
  domaines?: string[];
}

export interface BootstrapEcoleDto {
  cycles: CycleScolaire[];
  niveauxSupplementaires?: NiveauSection[];
}

export interface BootstrapResult {
  crees: number;
  ignores: number;
  total: number;
}

export interface ResolvedMatieres {
  source: 'ecole' | 'catalogue';
  matieres: MatiereProgramme[];
  domaines: string[];
}

@Injectable({ providedIn: 'root' })
export class ReferentielCiApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/referentiel-ci`;

  getCatalogue() {
    return this.http.get<ProgrammeOfficiel[]>(`${this.base}/catalogue`);
  }

  list() {
    return this.http.get<EcoleProgramme[]>(`${this.base}/programmes`);
  }

  findOne(niveau: NiveauSection, serie?: SerieLycee | null) {
    let params = new HttpParams();
    if (serie) params = params.set('serie', serie);
    return this.http.get<EcoleProgramme | null>(`${this.base}/programmes/${niveau}`, { params });
  }

  resolveMatieres(niveau: NiveauSection, serie?: SerieLycee | null) {
    let params = new HttpParams().set('niveau', niveau);
    if (serie) params = params.set('serie', serie);
    return this.http.get<ResolvedMatieres>(`${this.base}/matieres`, { params });
  }

  upsert(dto: UpsertProgrammeDto) {
    return this.http.put<EcoleProgramme>(`${this.base}/programmes`, dto);
  }

  bootstrap(dto: BootstrapEcoleDto) {
    return this.http.post<BootstrapResult>(`${this.base}/bootstrap`, dto);
  }

  remove(niveau: NiveauSection, serie?: SerieLycee | null) {
    let params = new HttpParams();
    if (serie) params = params.set('serie', serie);
    return this.http.delete<{ message: string }>(`${this.base}/programmes/${niveau}`, { params });
  }
}
