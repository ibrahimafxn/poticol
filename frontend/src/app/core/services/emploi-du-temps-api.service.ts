import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize, Observable, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Creneau {
  _id: string;
  ecoleId: string;
  sectionId: string;
  jour: number; // 0=Lundi … 4=Vendredi
  heureDebut: string;
  heureFin: string;
  matiere: string;
  enseignantId: string | null;
  salle: string | null;
  /** null = créneau récurrent (modèle) ; 'YYYY-MM-DD' = séance propre à cette semaine. */
  semaine: string | null;
  /** Pour un créneau récurrent : lundis ('YYYY-MM-DD') où il est annulé. */
  semainesAnnulees: string[];
  description: string | null;
  couleur: string;
}

export interface CreateCreneauDto {
  ecoleId: string;
  sectionId: string;
  jour: number;
  heureDebut: string;
  heureFin: string;
  matiere: string;
  enseignantId?: string | null;
  salle?: string | null;
  semaine?: string | null;
  semainesAnnulees?: string[];
  description?: string;
  couleur?: string;
}

@Injectable({ providedIn: 'root' })
export class EmploiDuTempsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/emploi-du-temps`;
  private readonly cacheTtlMs = 30_000;
  private cache = new Map<string, { data: Creneau[]; expiresAt: number }>();
  private inFlight = new Map<string, Observable<Creneau[]>>();

  /**
   * Créneaux d'une section pour une semaine donnée (lundi ISO 'YYYY-MM-DD').
   * Le serveur renvoie le modèle récurrent + les séances propres à la semaine.
   */
  getBySection(ecoleId: string, sectionId: string, semaine?: string) {
    const key = `${ecoleId}:${sectionId}:${semaine ?? ''}`;
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return of(cached.data);
    }

    const pending = this.inFlight.get(key);
    if (pending) return pending;

    let params = new HttpParams().set('ecoleId', ecoleId).set('sectionId', sectionId);
    if (semaine) params = params.set('semaine', semaine);
    const request$ = this.http.get<Creneau[]>(this.base, { params }).pipe(
      tap((data) => this.cache.set(key, { data, expiresAt: Date.now() + this.cacheTtlMs })),
      finalize(() => this.inFlight.delete(key)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.inFlight.set(key, request$);
    return request$;
  }

  create(dto: CreateCreneauDto) {
    return this.http.post<Creneau>(this.base, dto).pipe(
      tap(() => this.invalidateSection(dto.ecoleId, dto.sectionId)),
    );
  }

  update(id: string, dto: Partial<CreateCreneauDto>) {
    return this.http.patch<Creneau>(`${this.base}/${id}`, dto).pipe(
      tap(() => {
        if (dto.ecoleId && dto.sectionId) this.invalidateSection(dto.ecoleId, dto.sectionId);
        else this.cache.clear();
      }),
    );
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`).pipe(
      tap(() => this.cache.clear()),
    );
  }

  /** Invalide toutes les semaines en cache pour une section. */
  private invalidateSection(ecoleId: string, sectionId: string): void {
    const prefix = `${ecoleId}:${sectionId}:`;
    for (const key of [...this.cache.keys()]) {
      if (key.startsWith(prefix)) this.cache.delete(key);
    }
    for (const key of [...this.inFlight.keys()]) {
      if (key.startsWith(prefix)) this.inFlight.delete(key);
    }
  }
}
