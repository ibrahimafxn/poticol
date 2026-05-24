import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface StatmenFicheSignaletique {
  nomEtablissement: string;
  typeEtablissement: string;
  typeGestion: string;
  ville: string;
  adresse: string | null;
  telephone: string | null;
  numeroAgrement: string | null;
  codeIepp: string | null;
  anneeScol: string;
}

export interface StatmenLigneEffectif {
  sectionNom: string;
  niveau: string;
  garcons: number;
  filles: number;
  total: number;
  ivoiriens: number;
  etrangers: number;
  capacite: number;
  tauxRemplissage: number;
}

export interface StatmenEffectifs {
  lignes: StatmenLigneEffectif[];
  totalGarcons: number;
  totalFilles: number;
  totalEleves: number;
  totalIvoiriens: number;
  totalEtrangers: number;
}

export interface StatmenLignePersonnel {
  nom: string;
  prenom: string;
  email: string;
  classesAssignees: string[];
  statutEmploi: string;
  diplomePrincipal: string | null;
  anneeExperience: number | null;
}

export interface StatmenPersonnel {
  lignes: StatmenLignePersonnel[];
  totalEnseignants: number;
  avecProfil: number;
  sansProfil: number;
}

export interface StatmenLigneLocal {
  idLocal?: string;
  nom: string;
  type: string;
  sousType?: string;
  usage?: string;
  superficie: number | null;
  capacite: number | null;
  etat: string;
  equipements: string[];
  site?: string | null;
  commentaires?: string | null;
}

export interface StatmenLocaux {
  lignes: StatmenLigneLocal[];
  sallesClasse: number;
  autresLocaux: number;
  totalLocaux: number;
  alertesDegradees: string[];
}

export interface StatmenCompletionRate {
  score: number;
  manquants: string[];
}

export interface StatmenPreview {
  fiche: StatmenFicheSignaletique;
  effectifs: StatmenEffectifs;
  personnel: StatmenPersonnel;
  locaux: StatmenLocaux;
  resultats: unknown;
  completionRate: StatmenCompletionRate;
}

@Injectable({ providedIn: 'root' })
export class StatmenApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/statmen`;

  preview(anneeScol: string) {
    const params = new HttpParams().set('anneeScol', anneeScol);
    return this.http.get<StatmenPreview>(`${this.base}/preview`, { params });
  }

  export(anneeScol: string) {
    const params = new HttpParams().set('anneeScol', anneeScol);
    return this.http.get(`${this.base}/export`, { params, responseType: 'blob' });
  }

  exportSigeLocaux(anneeScol: string) {
    const params = new HttpParams().set('anneeScol', anneeScol);
    return this.http.get(`${this.base}/export-sige-locaux`, { params, responseType: 'blob' });
  }
}
