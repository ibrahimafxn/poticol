import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface PresenceEntry {
  eleveId: string;
  statut: 'PRESENT' | 'ABSENT' | 'JUSTIFIE' | 'CANTINE';
  date: string;
}

export interface BulkPresenceDto {
  ecoleId: string;
  date: string;
  presences: PresenceEntry[];
}

export interface PresenceStats {
  present: number;
  absent: number;
  justifie: number;
  cantine: number;
  total: number;
  dateDebut: string;
  dateFin: string;
}

@Injectable({ providedIn: 'root' })
export class PresencesApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/presences`;

  saveBulk(dto: BulkPresenceDto) {
    return this.http.post<void>(`${this.base}/bulk`, dto);
  }

  getStats(ecoleId: string, dateDebut: string, dateFin: string) {
    const params = new HttpParams()
      .set('ecoleId', ecoleId)
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);
    return this.http.get<PresenceStats>(`${this.base}/stats`, { params });
  }
}
