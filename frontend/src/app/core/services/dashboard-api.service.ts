import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface VueEnsemble {
  compteurs: {
    elevesActifs: number;
    messagesNonLus: number;
  };
  presencesAujourdhui: {
    date: string;
    total: number;
    present: number;
    absent: number;
    tauxPresence: number;
  };
  acquis: {
    periode: string;
    total: number;
    parNiveau: Record<string, number>;
    tauxAcquis: number;
  };
}

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/dashboard`;

  getVueEnsemble(ecoleId: string, periode: string) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('periode', periode);
    return this.http.get<VueEnsemble>(`${this.base}/vue-ensemble`, { params });
  }
}
