import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import type { CycleScolaire } from './sections-api.service';

export interface CycleStats {
  cycle: CycleScolaire;
  nbEleves: number;
  garcons: number;
  filles: number;
}

export interface EcoleAggregee {
  ecoleId: string;
  nom: string;
  ville: string;
  codeIepp: string | null;
  regionDrena: string | null;
  typeEtablissement: string;
  localisation: {
    latitude: number | null;
    longitude: number | null;
    statut: 'non_renseignee' | 'a_verifier' | 'a_valider' | 'validee';
    source: string | null;
  };
  nbEleves: number;
  nbSections: number;
  nbEnseignants: number;
  alertes: string[];
}

export interface ConsolidationTerritoriale {
  scope: { type: 'iepp' | 'drena'; value: string };
  nbEcoles: number;
  totalEleves: number;
  totalGarcons: number;
  totalFilles: number;
  totalEnseignants: number;
  parCycle: CycleStats[];
  ecoles: EcoleAggregee[];
}

@Injectable({ providedIn: 'root' })
export class PilotageTerritorialApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/pilotage-territorial`;

  getByIepp(codeIepp: string) {
    return this.http.get<ConsolidationTerritoriale>(
      `${this.base}/iepp/${encodeURIComponent(codeIepp)}`,
    );
  }

  getByDrena(region: string) {
    return this.http.get<ConsolidationTerritoriale>(
      `${this.base}/drena/${encodeURIComponent(region)}`,
    );
  }

  listIepps() {
    return this.http.get<string[]>(`${this.base}/referentiel/iepps`);
  }

  listRegions() {
    return this.http.get<string[]>(`${this.base}/referentiel/regions`);
  }
}
