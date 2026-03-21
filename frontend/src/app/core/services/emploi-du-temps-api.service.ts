import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Creneau {
  _id: string;
  ecoleId: string;
  sectionId: string;
  jour: number; // 0=Lundi … 4=Vendredi
  heureDebut: string;
  heureFin: string;
  matiere: string;
  description: string | null;
  couleur: string;
}

export interface CreateCreneauDto {
  ecoleId: string;
  sectionId: string;
  jour: number;
  heureDebut: string;
  heureFin: string;
  matiere: string;
  description?: string;
  couleur?: string;
}

@Injectable({ providedIn: 'root' })
export class EmploiDuTempsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/emploi-du-temps`;

  getBySection(ecoleId: string, sectionId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('sectionId', sectionId);
    return this.http.get<Creneau[]>(this.base, { params });
  }

  create(dto: CreateCreneauDto) {
    return this.http.post<Creneau>(this.base, dto);
  }

  update(id: string, dto: Partial<CreateCreneauDto>) {
    return this.http.patch<Creneau>(`${this.base}/${id}`, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
