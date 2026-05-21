import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Eleve } from './eleves-api.service';
import { Acquis } from './acquis-api.service';
import { PresenceRecord } from './presences-api.service';
import { ResponsableLegal } from './famille-api.service';
import { Evenement } from './agenda-api.service';
import { Message } from './messages-api.service';
import { GaleriePhoto } from './galerie-api.service';

export type TodayPresenceStatus = 'present' | 'absent' | 'justifie' | 'cantine' | 'unknown';

export interface ParentAlert {
  type: string;
  priority: 'normal' | 'important' | 'urgent';
  message: string;
}

export interface ParentSummary {
  eleve: Eleve;
  child: Eleve;
  responsables: ResponsableLegal[];
  acquis: Acquis[];
  presences: PresenceRecord[];
  presenceStats: {
    present: number;
    absent: number;
    justifie: number;
    total: number;
    tauxPresent: number;
  };
  acquisSummary: {
    total: number;
    acquis: number;
    enCours: number;
    nonEvalue: number;
  };
  todayPresence: {
    status: TodayPresenceStatus;
    records: PresenceRecord[];
    updatedAt: string | null;
  };
  latestPhotos: GaleriePhoto[];
  latestMessages: Message[];
  nextEvent: Evenement | null;
  todayActivities: Evenement[];
  alerts: ParentAlert[];
  unreadMessages: number;
  notificationCount: number;
  generatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class ParentApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/parent`;

  getSummary(eleveId: string, annee: number, mois: number) {
    const params = new HttpParams()
      .set('annee', annee)
      .set('mois', mois);
    return this.http.get<ParentSummary>(`${this.base}/summary/${eleveId}`, { params });
  }
}
