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
  inscritCantine: boolean;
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

  setCantine(id: string, inscrit: boolean) {
    return this.http.patch<Eleve>(`${this.base}/${id}/cantine`, { inscrit });
  }

  archiveEleve(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }

  exportDossierPdf(id: string) {
    return this.http.get(`${this.base}/${id}/export`, { responseType: 'blob' });
  }

  exportAcquisPdf(id: string, periode?: string, appreciation?: string) {
    let params = new HttpParams();
    if (periode)       params = params.set('periode', periode);
    if (appreciation)  params = params.set('appreciation', appreciation);
    return this.http.get(`${this.base}/${id}/export-acquis`, { responseType: 'blob', params });
  }
}
