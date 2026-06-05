import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface InstitutionalProfile {
  code: string;
  role: string;
  nom: string;
  type: 'central' | 'regional' | 'transversal';
  missionSynthese: string;
  domaines: string[];
  emailDemo: string;
  sourceUrl: string;
  defaultRoute: string;
  widgets: string[];
  permissions: string[];
}

export interface InstitutionalWidget {
  key: string;
  titre: string;
  description: string;
}

export interface DirectionKpi {
  key: string;
  label: string;
  value: number | string;
  unit?: string;
  description: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
}

export interface DirectionWorkspace {
  titre: string;
  sousTitre: string;
  priorites: string[];
  decisions: string[];
  rapports: string[];
  actions: Array<{
    label: string;
    route: string;
    permission?: string;
  }>;
}

export interface InstitutionnelHome {
  profile: InstitutionalProfile | null;
  workspace: DirectionWorkspace;
  scope: { type: string; region: string | null };
  permissions: string[];
  widgets: InstitutionalWidget[];
  kpis: DirectionKpi[];
  indicateurs: {
    ecoles: number;
    eleves: number;
    comptesDemoInstitutionnels: number;
  };
  gardeFous: string[];
  generatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class InstitutionnelApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/institutionnel`;

  getProfiles() {
    return this.http.get<InstitutionalProfile[]>(`${this.base}/profiles`);
  }

  getHome() {
    return this.http.get<InstitutionnelHome>(`${this.base}/home`);
  }
}
