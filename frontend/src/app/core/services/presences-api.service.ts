import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface PresenceEntry {
  eleveId: string;
  statut: 'present' | 'absent' | 'justifie' | 'cantine';
  note?: string;
}

export interface BulkPresenceDto {
  ecoleId: string;
  date: string;
  presences: PresenceEntry[];
}

export interface PresenceRecord {
  _id: string;
  eleveId: string;
  ecoleId: string;
  date: string;
  statut: 'present' | 'absent' | 'justifie' | 'cantine';
  note?: string;
  saisiPar: string;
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

  getByDate(ecoleId: string, date: string) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('date', date);
    return this.http.get<PresenceRecord[]>(this.base, { params });
  }

  saveBulk(dto: BulkPresenceDto) {
    return this.http.post<void>(`${this.base}/bulk`, dto);
  }

  getStats(ecoleId: string, dateDebut: string, dateFin: string, eleveIds?: string[]) {
    let params = new HttpParams()
      .set('ecoleId', ecoleId)
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);
    if (eleveIds !== undefined) {
      params = params.set('eleveIds', eleveIds.join(','));
    }
    return this.http.get<PresenceStats>(`${this.base}/stats`, { params });
  }

  getAlertes(ecoleId: string, seuil = 3, jours = 14) {
    const params = new HttpParams()
      .set('ecoleId', ecoleId)
      .set('seuil', seuil)
      .set('jours', jours);
    return this.http.get<{ eleveId: string; absences: number }[]>(`${this.base}/alertes`, { params });
  }
}
