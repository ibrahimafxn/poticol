import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type TypeEvenement = 'ACTIVITE' | 'SORTIE' | 'REUNION' | 'RAPPEL' | 'CONGE' | 'INTERVENANT' | 'RYTHME' | 'AUTRE';
export type Destinataires = 'ecole' | 'section' | 'familles';

export const TYPE_LABELS: Record<TypeEvenement, string> = {
  ACTIVITE:    'Activité',
  SORTIE:      'Sortie',
  REUNION:     'Réunion',
  RAPPEL:      'Rappel',
  CONGE:       'Congé / fermeture',
  INTERVENANT: 'Intervenant',
  RYTHME:      'Rythme scolaire',
  AUTRE:       'Autre',
};

export const DESTINATAIRES_LABELS: Record<Destinataires, string> = {
  ecole:    'Toute l\'école',
  section:  'Une section',
  familles: 'Familles uniquement',
};

export interface Evenement {
  _id: string;
  ecoleId: string;
  titre: string;
  description: string | null;
  dateDebut: string;
  dateFin: string;
  type: TypeEvenement;
  destinataires: Destinataires;
  sectionId?: string | null;
  coverMinioPath?: string | null;
  coverUrl?: string | null;
  creePar: string;
  visibleParents: boolean;
}

export interface CreateEvenementDto {
  ecoleId: string;
  titre: string;
  description?: string;
  dateDebut: string;
  dateFin: string;
  type: TypeEvenement;
  destinataires: Destinataires;
  sectionId?: string;
  visibleParents: boolean;
  coverMinioPath?: string;
}

export interface AgendaCoverUpload {
  coverMinioPath: string;
  coverUrl: string | null;
}

@Injectable({ providedIn: 'root' })
export class AgendaApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/agenda`;

  getByEcole(ecoleId: string, dateDebut?: string, dateFin?: string) {
    let params = new HttpParams().set('ecoleId', ecoleId);
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin)   params = params.set('dateFin', dateFin);
    return this.http.get<Evenement[]>(this.base, { params });
  }

  create(dto: CreateEvenementDto) {
    return this.http.post<Evenement>(this.base, dto);
  }

  uploadCover(photo: File) {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<AgendaCoverUpload>(`${this.base}/cover`, formData);
  }

  update(id: string, dto: Partial<CreateEvenementDto>) {
    return this.http.put<Evenement>(`${this.base}/${id}`, dto);
  }

  remove(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
