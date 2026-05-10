import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface PostDuJour {
  _id:       string;
  ecoleId:   string;
  sectionId: string;
  date:      string;
  url:       string;
  legende:   string | null;
  auteurId:  string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PostsDuJourApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/posts-du-jour`;

  getBySection(ecoleId: string, sectionId: string, limit = 30) {
    const params = new HttpParams()
      .set('ecoleId', ecoleId)
      .set('sectionId', sectionId)
      .set('limit', limit.toString());
    return this.http.get<PostDuJour[]>(this.base, { params });
  }

  getByDate(ecoleId: string, date: string) {
    const params = new HttpParams().set('ecoleId', ecoleId).set('date', date);
    return this.http.get<PostDuJour[]>(this.base, { params });
  }

  publier(formData: FormData) {
    return this.http.post<PostDuJour>(this.base, formData);
  }

  supprimer(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
