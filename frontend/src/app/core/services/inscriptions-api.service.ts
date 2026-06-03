import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface InscrireDto {
  eleveId: string;
  sectionId: string;
  anneeScol: string;
}

export interface ChangerSectionDto {
  eleveId: string;
  nouvelleSectionId: string;
}

@Injectable({ providedIn: 'root' })
export class InscriptionsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/inscriptions`;

  inscrire(dto: InscrireDto) {
    return this.http.post<void>(this.base, dto);
  }

  changerSection(dto: ChangerSectionDto) {
    return this.http.put<void>(`${this.base}/${dto.eleveId}/section`, {
      sectionId: dto.nouvelleSectionId,
    });
  }
}
