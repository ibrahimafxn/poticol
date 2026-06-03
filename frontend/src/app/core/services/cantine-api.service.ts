import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type StatutCantineMenu = 'brouillon' | 'publie' | 'archive';
export type ActionHistoriqueCantine =
  | 'create'
  | 'update'
  | 'delete'
  | 'publish'
  | 'archive'
  | 'restore';

export interface CantineMenu {
  _id: string;
  ecoleId: string;
  date: string;
  titre: string;
  statut: StatutCantineMenu;
  menuCantine: string[];
  platPrincipal: string | null;
  accompagnement: string | null;
  dessert: string | null;
  boisson: string | null;
  allergenes: string[];
  nutritionScore: number;
  portions: number | null;
  notes: string | null;
  actif: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CantineHistoriqueItem {
  menuId: string;
  dateMenu: string;
  titre: string;
  action: ActionHistoriqueCantine;
  at: string;
  auteurId: string | null;
  auteurEmail: string | null;
  resume: string | null;
  snapshot: Record<string, unknown> | null;
  statut: StatutCantineMenu;
}

export interface CreateCantineMenuPayload {
  date: string;
  titre: string;
  statut?: StatutCantineMenu;
  menuCantine?: string[];
  platPrincipal?: string | null;
  accompagnement?: string | null;
  dessert?: string | null;
  boisson?: string | null;
  allergenes?: string[];
  nutritionScore?: number;
  portions?: number | null;
  notes?: string | null;
}

export type UpdateCantineMenuPayload = Partial<CreateCantineMenuPayload>;

@Injectable({ providedIn: 'root' })
export class CantineApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/cantine`;

  list(opts?: { dateDebut?: string; dateFin?: string; statut?: StatutCantineMenu; q?: string }) {
    let params = new HttpParams();
    if (opts?.dateDebut) params = params.set('dateDebut', opts.dateDebut);
    if (opts?.dateFin) params = params.set('dateFin', opts.dateFin);
    if (opts?.statut) params = params.set('statut', opts.statut);
    if (opts?.q) params = params.set('q', opts.q);
    return this.http.get<CantineMenu[]>(this.base, { params });
  }

  history(opts?: { dateDebut?: string; dateFin?: string; limit?: number }) {
    let params = new HttpParams();
    if (opts?.dateDebut) params = params.set('dateDebut', opts.dateDebut);
    if (opts?.dateFin) params = params.set('dateFin', opts.dateFin);
    if (opts?.limit) params = params.set('limit', opts.limit);
    return this.http.get<CantineHistoriqueItem[]>(`${this.base}/historique`, { params });
  }

  getById(id: string) {
    return this.http.get<CantineMenu>(`${this.base}/${id}`);
  }

  create(dto: CreateCantineMenuPayload) {
    return this.http.post<CantineMenu>(this.base, dto);
  }

  update(id: string, dto: UpdateCantineMenuPayload) {
    return this.http.patch<CantineMenu>(`${this.base}/${id}`, dto);
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
