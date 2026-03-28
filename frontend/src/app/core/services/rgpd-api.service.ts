import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RgpdApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/rgpd`;

  exportPortabilite(eleveId: string) {
    return this.http.get<Record<string, unknown>>(`${this.base}/export/${eleveId}`);
  }

  exportPortabilitePdf(eleveId: string) {
    return this.http.get(`${this.base}/export/${eleveId}/pdf`, { responseType: 'blob' });
  }
}
