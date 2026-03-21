import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Section {
  _id: string;
  ecoleId: string;
  nom: string;
  niveau: 'PS' | 'MS' | 'GS' | 'TPS';
  enseignantId?: string | null;
  capacite: number;
  anneeScol: string;
  active: boolean;
}

export interface CreateSectionDto {
  ecoleId: string;
  nom: string;
  niveau: 'PS' | 'MS' | 'GS' | 'TPS';
  enseignantId?: string;
  capacite: number;
  anneeScol: string;
}

@Injectable({ providedIn: 'root' })
export class SectionsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/sections`;

  getByEcole(ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.get<Section[]>(this.base, { params });
  }

  create(dto: CreateSectionDto) {
    return this.http.post<Section>(this.base, dto);
  }

  update(id: string, dto: Partial<CreateSectionDto>) {
    return this.http.put<Section>(`${this.base}/${id}`, dto);
  }

  getEleves(id: string) {
    return this.http.get<{ _id: string; prenom: string; nom: string; genre: string }[]>(`${this.base}/${id}/eleves`);
  }

  remove(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
