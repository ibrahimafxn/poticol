import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type TypeEtablissement =
  | 'prescolaire'
  | 'maternelle'
  | 'maternelle_primaire'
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
  logoMinioPath?: string | null;
  loginMarketingMinioPath?: string | null;
  logoUrl?: string | null;
  loginMarketingUrl?: string | null;
  adminCompteActif?: boolean;
  trialEndsAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SchoolLoginBranding {
  _id: string;
  nom: string;
  ville: string;
  typeEtablissement: TypeEtablissement;
  logoUrl: string | null;
  loginMarketingUrl: string | null;
}

export interface SchoolLoginDirectoryItem {
  _id: string;
  nom: string;
  ville: string;
  typeEtablissement: TypeEtablissement;
  logoUrl: string | null;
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
  logoMinioPath?: string;
  loginMarketingMinioPath?: string;
}

@Injectable({ providedIn: 'root' })
export class SchoolsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/schools`;

  getMonEcole() {
    return this.http.get<SchoolProfile>(`${this.base}/mon-ecole`);
  }

  getSchool(id: string) {
    return this.http.get<SchoolProfile>(`${this.base}/${id}`);
  }

  updateMonEcole(dto: UpdateMonEcoleDto) {
    return this.http.patch<SchoolProfile>(`${this.base}/mon-ecole`, dto);
  }

  updateSchool(id: string, dto: UpdateMonEcoleDto) {
    return this.http.patch<SchoolProfile>(`${this.base}/${id}`, dto);
  }

  getPublicLoginBranding(schoolId: string) {
    return this.http.get<SchoolLoginBranding>(`${this.base}/public/${schoolId}/login-branding`);
  }

  searchPublicDirectory(query: string) {
    return this.http.get<SchoolLoginDirectoryItem[]>(`${this.base}/public/directory`, {
      params: { q: query },
    });
  }

  uploadMonEcoleLogo(photo: File) {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<{ url: string | null; school: SchoolProfile }>(`${this.base}/mon-ecole/logo`, formData);
  }

  uploadMonEcoleLoginVisual(photo: File) {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<{ url: string | null; school: SchoolProfile }>(`${this.base}/mon-ecole/login-visual`, formData);
  }

  uploadSchoolLogo(schoolId: string, photo: File) {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<{ url: string | null; school: SchoolProfile }>(`${this.base}/${schoolId}/logo`, formData);
  }

  uploadSchoolLoginVisual(schoolId: string, photo: File) {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<{ url: string | null; school: SchoolProfile }>(`${this.base}/${schoolId}/login-visual`, formData);
  }
}
