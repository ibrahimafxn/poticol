import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Acquis {
  _id: string;
  eleveId: string;
  competence: string;
  niveau: 'NON_ACQUIS' | 'EN_COURS' | 'ACQUIS' | 'DEPASSE';
  periode: string;
  enseignantId: string;
}

export interface UpsertAcquisDto {
  eleveId: string;
  competence: string;
  niveau: 'NON_ACQUIS' | 'EN_COURS' | 'ACQUIS' | 'DEPASSE';
  periode: string;
  ecoleId: string;
}

@Injectable({ providedIn: 'root' })
export class AcquisApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/acquis`;

  getByEleve(eleveId: string) {
    const params = new HttpParams().set('eleveId', eleveId);
    return this.http.get<Acquis[]>(this.base, { params });
  }

  upsert(dto: UpsertAcquisDto) {
    return this.http.post<Acquis>(this.base, dto);
  }
}
