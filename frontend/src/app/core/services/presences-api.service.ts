import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type SessionPresence = 'matin' | 'apres_midi';

export interface PresenceEntry {
  eleveId: string;
  statut: 'present' | 'absent' | 'justifie' | 'cantine';
  session?: SessionPresence;
  note?: string;
}

export interface BulkPresenceDto {
  ecoleId: string;
  date: string;
  session: SessionPresence;
  presences: PresenceEntry[];
}

export interface PresenceRecord {
  _id: string;
  eleveId: string;
  ecoleId: string;
  date: string;
  session: SessionPresence;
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

export interface StatEleveRow {
  eleveId: string;
  present: number;
  absent: number;
  justifie: number;
  cantine: number;
  total: number;
  pctPresent: number;
  pctAbsent: number;
}

export interface PresenceQrToken {
  token: string;
  expiresAt: string;
  eleve: { _id: string; prenom: string; nom: string };
}

@Injectable({ providedIn: 'root' })
export class PresencesApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/presences`;

  getByDate(ecoleId: string, date: string, session?: SessionPresence) {
    let params = new HttpParams().set('ecoleId', ecoleId).set('date', date);
    if (session) params = params.set('session', session);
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

  getStatsEleves(ecoleId: string, dateDebut: string, dateFin: string, session?: SessionPresence) {
    let params = new HttpParams()
      .set('ecoleId', ecoleId)
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);
    if (session) params = params.set('session', session);
    return this.http.get<StatEleveRow[]>(`${this.base}/stats-eleves`, { params });
  }

  /** Présences d'un enfant sur un mois — accès PARENT */
  getByEleveMonth(eleveId: string, annee: number, mois: number) {
    const params = new HttpParams().set('annee', annee).set('mois', mois);
    return this.http.get<PresenceRecord[]>(`${this.base}/enfant/${eleveId}`, { params });
  }

  getHistorique(ecoleId: string, dateDebut: string, dateFin: string, session?: SessionPresence) {
    let params = new HttpParams()
      .set('ecoleId', ecoleId)
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);
    if (session) params = params.set('session', session);
    return this.http.get<(PresenceRecord & { prenom: string; nom: string })[]>(
      `${this.base}/historique`,
      { params },
    );
  }

  getAlertes(ecoleId: string, seuil = 3, jours = 14) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('seuil', seuil).set('jours', jours);
    return this.http.get<{ eleveId: string; absences: number }[]>(`${this.base}/alertes`, {
      params,
    });
  }

  generateQr(eleveId: string, ecoleId: string) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.get<PresenceQrToken>(`${this.base}/qr/${eleveId}`, { params });
  }

  scanQr(
    dto: {
      token: string;
      date?: string;
      session?: SessionPresence;
      statut?: PresenceEntry['statut'];
    },
    ecoleId: string,
  ) {
    const params = new HttpParams().set('ecoleId', ecoleId);
    return this.http.post<{
      presence: PresenceRecord;
      eleve: { _id: string; prenom: string; nom: string };
      mode: 'qr';
    }>(`${this.base}/qr/scan`, dto, { params });
  }
}
