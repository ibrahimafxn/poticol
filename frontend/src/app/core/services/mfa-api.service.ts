import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface EnrollResponse {
  otpauthUrl: string;
  manualKey: string;
}

@Injectable({ providedIn: 'root' })
export class MfaApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/auth`;

  enroll() {
    return this.http.post<EnrollResponse>(`${this.base}/mfa/enroll`, {});
  }

  activate(code: string) {
    return this.http.post<{ activated: true }>(`${this.base}/mfa/activate`, { code });
  }
}
