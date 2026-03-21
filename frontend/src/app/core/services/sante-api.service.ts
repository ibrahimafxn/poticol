import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface SanteDto {
  allergies: string;
  pathologies: string;
  traitements: string;
  medecinContact: string;
}

@Injectable({ providedIn: 'root' })
export class SanteApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/eleves`;

  getSante(eleveId: string) {
    return this.http.get<SanteDto>(`${this.base}/${eleveId}/sante`);
  }

  updateSante(eleveId: string, dto: SanteDto) {
    return this.http.put<SanteDto>(`${this.base}/${eleveId}/sante`, dto);
  }
}
