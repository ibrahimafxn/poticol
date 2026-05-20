import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface LigneImport {
  ligne: number;
  prenom: string;
  nom: string;
  dateNaissance: string;
  genre: string;
  classe: string;
  nationalite: string;
  erreurs: string[];
  valide: boolean;
}

export interface ResultatImport {
  total: number;
  valides: number;
  enErreur: number;
  doublons: number;
  lignes: LigneImport[];
  committed: boolean;
  importes: number;
}

@Injectable({ providedIn: 'root' })
export class ElevesImportApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/eleves`;

  /** Téléverse le fichier ; commit=false → aperçu, commit=true → insertion. */
  analyser(fichier: File, commit: boolean) {
    const form = new FormData();
    form.append('fichier', fichier);
    return this.http.post<ResultatImport>(
      `${this.base}/import?commit=${commit}`,
      form,
    );
  }

  /** Récupère l'URL du modèle Excel (à ouvrir via fetch authentifié). */
  templateUrl(): string {
    return `${this.base}/import/template`;
  }

  async telechargerTemplate(token: string): Promise<void> {
    const res = await fetch(this.templateUrl(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Téléchargement refusé : ${res.status}`);
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = 'modele-import-eleves.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}
