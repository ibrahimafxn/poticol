import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type NiveauMaitrise = 'non_acquis' | 'en_cours' | 'acquis' | 'depasse';

export interface Acquis {
  _id: string;
  eleveId: string;
  competence: string;
  niveau: NiveauMaitrise;
  periode: string;
  enseignantId: string;
}

export interface UpsertAcquisDto {
  eleveId: string;
  competence: string;
  niveau: NiveauMaitrise;
  periode: string;
  ecoleId: string;
}

@Injectable({ providedIn: 'root' })
export class AcquisApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/acquis`;

  getByEleve(eleveId: string) {
    return this.http.get<Acquis[]>(`${this.base}/${eleveId}`);
  }

  upsert(dto: UpsertAcquisDto) {
    return this.http.post<Acquis>(this.base, dto);
  }
}
