import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Consentement {
  accord: boolean;
  dateSignature: string | null;
  fichierSigneUrl?: string | null;
  dateRetrait: string | null;
}

export interface CreateConsentementDto {
  eleveId: string;
  accord: boolean;
  fichierSigneUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ConsentsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/consentements`;

  getByEleve(eleveId: string) {
    return this.http.get<Consentement | null>(`${this.base}/${eleveId}`);
  }

  create(dto: CreateConsentementDto) {
    return this.http.post<Consentement>(this.base, dto);
  }

  revoke(eleveId: string) {
    return this.http.delete<{ message: string }>(`${this.base}/${eleveId}`);
  }
}
