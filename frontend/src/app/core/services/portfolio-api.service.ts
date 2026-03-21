import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface PortfolioItem {
  _id: string;
  eleveId: string;
  titre: string;
  description: string;
  type: string;
  minioPath: string;
  url: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PortfolioApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/portfolio`;

  getByEleve(eleveId: string) {
    const params = new HttpParams().set('eleveId', eleveId);
    return this.http.get<PortfolioItem[]>(this.base, { params });
  }

  upload(eleveId: string, ecoleId: string, file: File, titre: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('eleveId', eleveId);
    formData.append('ecoleId', ecoleId);
    formData.append('titre', titre);
    return this.http.post<PortfolioItem>(this.base, formData);
  }

  deleteItem(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
