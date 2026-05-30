import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface PortfolioItem {
  _id: string;
  eleveId: string;
  titre: string;
  description: string | null;
  typeFichier: string;
  minioPath: string;
  url: string;
  createdAt: string;
  domaine: string | null;
  competenceIds: string[];
  commentaireEnseignant: string | null;
  niveauEleve: number | null;  // 1 | 2 | 3
  statutValidation?: 'brouillon' | 'en_attente' | 'valide' | 'rejete';
  commentaireValidation?: string | null;
  validePar?: string | null;
  dateValidation?: string | null;
}

export interface UploadPortfolioPayload {
  titre: string;
  domaine?: string;
  competenceIds?: string[];
  commentaireEnseignant?: string;
  niveauEleve?: number;
}

@Injectable({ providedIn: 'root' })
export class PortfolioApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/portfolio`;

  getByEleve(eleveId: string) {
    return this.http.get<PortfolioItem[]>(`${this.base}/${eleveId}`);
  }

  upload(eleveId: string, ecoleId: string, file: File, payload: UploadPortfolioPayload) {
    const formData = new FormData();
    formData.append('fichier', file);
    formData.append('eleveId', eleveId);
    formData.append('ecoleId', ecoleId);
    formData.append('titre', payload.titre);
    if (payload.domaine)               formData.append('domaine', payload.domaine);
    if (payload.commentaireEnseignant) formData.append('commentaireEnseignant', payload.commentaireEnseignant);
    if (payload.niveauEleve != null)   formData.append('niveauEleve', String(payload.niveauEleve));
    (payload.competenceIds ?? []).forEach(id => formData.append('competenceIds', id));
    return this.http.post<PortfolioItem>(this.base, formData);
  }

  deleteItem(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }

  validateItem(id: string, statut: 'valide' | 'rejete', commentaire?: string) {
    return this.http.patch<PortfolioItem>(`${this.base}/${id}/validation`, { statut, commentaire });
  }
}
