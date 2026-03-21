import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface GaleriePhoto {
  _id: string;
  ecoleId: string;
  sectionId: string | null;
  album: string;
  url: string;
  legende: string | null;
  uploadedBy: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class GalerieApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/galerie`;

  getByEcole(ecoleId: string, sectionId?: string) {
    let params = new HttpParams().set('ecoleId', ecoleId);
    if (sectionId) params = params.set('sectionId', sectionId);
    return this.http.get<GaleriePhoto[]>(this.base, { params });
  }

  addPhoto(formData: FormData) {
    return this.http.post<GaleriePhoto>(this.base, formData);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
