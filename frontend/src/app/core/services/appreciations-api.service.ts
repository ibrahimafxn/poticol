import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Appreciation {
  _id: string;
  eleveId: string;
  ecoleId: string;
  periode: string;
  auteurId: string;
  texte: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AppreciationsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/appreciations`;

  getByEleve(eleveId: string, periode?: string) {
    let params = new HttpParams();
    if (periode) params = params.set('periode', periode);
    return this.http.get<Appreciation[]>(`${this.base}/${eleveId}`, { params });
  }

  upsert(dto: { eleveId: string; ecoleId: string; periode: string; texte: string }) {
    return this.http.post<Appreciation>(this.base, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
