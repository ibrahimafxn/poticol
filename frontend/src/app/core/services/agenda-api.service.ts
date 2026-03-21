import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Evenement {
  _id: string;
  ecoleId: string;
  titre: string;
  description: string;
  dateDebut: string;
  dateFin: string;
  type: 'REUNION' | 'SORTIE' | 'CONGE' | 'EXAMEN' | 'AUTRE';
  sectionId: string;
  creePar: string;
  visibleParents: boolean;
}

export interface CreateEvenementDto {
  ecoleId: string;
  titre: string;
  description: string;
  dateDebut: string;
  dateFin: string;
  type: 'REUNION' | 'SORTIE' | 'CONGE' | 'EXAMEN' | 'AUTRE';
  visibleParents: boolean;
}

@Injectable({ providedIn: 'root' })
export class AgendaApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/agenda`;

  getByEcole(ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.get<Evenement[]>(this.base, { params });
  }

  create(dto: CreateEvenementDto) {
    return this.http.post<Evenement>(this.base, dto);
  }

  update(id: string, dto: Partial<CreateEvenementDto>) {
    return this.http.put<Evenement>(`${this.base}/${id}`, dto);
  }

  remove(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
