import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface AnimationMedia {
  minioPath: string;
  type: 'photo' | 'video';
  legende: string | null;
  url: string;
}

export interface Animation {
  _id: string;
  ecoleId: string;
  titre: string;
  description: string | null;
  sectionId: string | null;
  eleveId: string | null;
  medias: AnimationMedia[];
  createdBy: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AnimationsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/animations`;

  getByEcole(ecoleId: string, sectionId?: string, eleveId?: string) {
    let params = new HttpParams().set('ecoleId', ecoleId);
    if (sectionId) params = params.set('sectionId', sectionId);
    if (eleveId)   params = params.set('eleveId', eleveId);
    return this.http.get<Animation[]>(this.base, { params });
  }

  getById(id: string) {
    return this.http.get<Animation>(`${this.base}/${id}`);
  }

  create(formData: FormData) {
    return this.http.post<Animation>(this.base, formData);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
