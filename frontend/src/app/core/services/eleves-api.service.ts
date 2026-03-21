import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type Genre = 'Garçon' | 'Fille';

export interface Eleve {
  _id: string;
  ecoleId: string;
  prenom: string;
  nom: string;
  dateNaissance: string;
  genre: Genre;
  sectionId?: string;
  photoUrl?: string | null;
  actif: boolean;
}

export interface CreateElevePayload {
  ecoleId: string;
  prenom: string;
  nom: string;
  dateNaissance: string;
  genre: Genre;
  sectionId?: string;
}

@Injectable({ providedIn: 'root' })
export class ElevesApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/eleves`;

  getEleves(ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.get<Eleve[]>(this.base, { params });
  }

  getEleve(id: string) {
    return this.http.get<Eleve>(`${this.base}/${id}`);
  }

  createEleve(payload: CreateElevePayload) {
    return this.http.post<Eleve>(this.base, payload);
  }

  updateEleve(id: string, payload: Partial<CreateElevePayload>) {
    return this.http.put<Eleve>(`${this.base}/${id}`, payload);
  }

  archiveEleve(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
