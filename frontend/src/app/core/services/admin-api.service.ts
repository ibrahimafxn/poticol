import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SchoolProfile, StatutEcole, TypeEtablissement } from './schools-api.service';

export interface AdminDashboard {
  ecoles: {
    total: number;
    actives: number;
    trial: number;
    suspendues: number;
    trialsExpirantBientot: number;
  };
  utilisateurs: { total: number };
  eleves: { total: number };
  ecolesRecentes: Array<{
    _id: string;
    nom: string;
    ville: string;
    typeEtablissement: TypeEtablissement;
    statut: StatutEcole;
    adminEmail: string;
    trialEndsAt?: string;
    adminCompteActif?: boolean;
    createdAt?: string;
  }>;
}

export interface SupervisionSchool extends SchoolProfile {
  nbEleves: number;
  nbUtilisateurs: number;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin`;
  private schoolsBase = `${environment.apiUrl}/schools`;

  getDashboard() {
    return this.http.get<AdminDashboard>(`${this.base}/dashboard`);
  }

  getEcoles(statut?: StatutEcole) {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    return this.http.get<SupervisionSchool[]>(`${this.base}/ecoles`, { params });
  }

  activateSchool(id: string) {
    return this.http.patch<SupervisionSchool>(`${this.schoolsBase}/${id}/activer`, {});
  }

  suspendSchool(id: string) {
    return this.http.patch<SupervisionSchool>(`${this.schoolsBase}/${id}/suspendre`, {});
  }
}
