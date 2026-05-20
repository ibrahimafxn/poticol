import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type TypeEtablissement =
  | 'prescolaire'
  | 'maternelle'
  | 'primaire'
  | 'college'
  | 'lycee'
  | 'mixte';

export type StatutEcole = 'trial' | 'active' | 'suspended';

export interface SchoolProfile {
  _id: string;
  nom: string;
  ville: string;
  pays: string;
  typeEtablissement: TypeEtablissement;
  adminEmail: string;
  statut: StatutEcole;
  devise: string;
  telephone: string | null;
  adresse: string | null;
  typeGestion?: string;
  numeroAgrement?: string | null;
  codeIepp?: string | null;
  regionDrena?: string | null;
  adminCompteActif?: boolean;
  trialEndsAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateMonEcoleDto {
  nom?: string;
  ville?: string;
  telephone?: string;
  adresse?: string;
  typeEtablissement?: TypeEtablissement;
  typeGestion?: string;
  numeroAgrement?: string;
  codeIepp?: string;
  regionDrena?: string;
}

@Injectable({ providedIn: 'root' })
export class SchoolsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/schools`;

  getMonEcole() {
    return this.http.get<SchoolProfile>(`${this.base}/mon-ecole`);
  }

  updateMonEcole(dto: UpdateMonEcoleDto) {
    return this.http.patch<SchoolProfile>(`${this.base}/mon-ecole`, dto);
  }
}
