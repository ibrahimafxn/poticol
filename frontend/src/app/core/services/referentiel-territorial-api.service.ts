import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Drena {
  _id: string;
  code: string;
  nom: string;
  villeSiege: string | null;
  territoireAdministratif: string | null;
  actif: boolean;
}

export interface Iepp {
  _id: string;
  code: string;
  nom: string;
  drenaId: string;
  email?: string | null;
  source?: string | null;
  sourceUrl?: string | null;
  sourcePage?: number | null;
  sourceRow?: number | null;
  niveauValidation?: string | null;
  sourceDuplicateIndex?: number | null;
  actif: boolean;
}

export interface DrenaAvecIepps extends Drena {
  iepps: Iepp[];
}

@Injectable({ providedIn: 'root' })
export class ReferentielTerritorialApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/referentiel-territorial`;

  getArborescence() {
    return this.http.get<DrenaAvecIepps[]>(`${this.base}/arborescence`);
  }

  listDrena() {
    return this.http.get<Drena[]>(`${this.base}/drena`);
  }

  listIepp(drenaId?: string) {
    let params = new HttpParams();
    if (drenaId) params = params.set('drenaId', drenaId);
    return this.http.get<Iepp[]>(`${this.base}/iepp`, { params });
  }

  // ── CRUD DRENA (SUPER_ADMIN) ───────────────────────────────────────────────
  createDrena(dto: {
    code: string;
    nom: string;
    villeSiege?: string | null;
    territoireAdministratif?: string | null;
  }) {
    return this.http.post<Drena>(`${this.base}/drena`, dto);
  }

  updateDrena(
    id: string,
    dto: Partial<{
      code: string;
      nom: string;
      villeSiege: string | null;
      territoireAdministratif: string | null;
      actif: boolean;
    }>,
  ) {
    return this.http.patch<Drena>(`${this.base}/drena/${id}`, dto);
  }

  deleteDrena(id: string) {
    return this.http.delete<{ message: string }>(`${this.base}/drena/${id}`);
  }

  // ── CRUD IEPP (SUPER_ADMIN) ────────────────────────────────────────────────
  createIepp(dto: { code: string; nom: string; drenaId: string }) {
    return this.http.post<Iepp>(`${this.base}/iepp`, dto);
  }

  updateIepp(
    id: string,
    dto: Partial<{ code: string; nom: string; drenaId: string; actif: boolean }>,
  ) {
    return this.http.patch<Iepp>(`${this.base}/iepp/${id}`, dto);
  }

  deleteIepp(id: string) {
    return this.http.delete<{ message: string }>(`${this.base}/iepp/${id}`);
  }
}
