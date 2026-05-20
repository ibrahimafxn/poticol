import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface LigneImportEnseignant {
  ligne: number;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  motDePasse: string | null;
  motDePasseGenere: boolean;
  erreurs: string[];
  valide: boolean;
}

export interface ResultatImportEnseignants {
  total: number;
  valides: number;
  enErreur: number;
  lignes: LigneImportEnseignant[];
  committed: boolean;
  importes: number;
}

@Injectable({ providedIn: 'root' })
export class EnseignantsImportApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/users/enseignants/import`;

  analyser(fichier: File, commit: boolean) {
    const form = new FormData();
    form.append('fichier', fichier);
    return this.http.post<ResultatImportEnseignants>(`${this.base}?commit=${commit}`, form);
  }

  async telechargerTemplate(token: string): Promise<void> {
    const res = await fetch(`${this.base}/template`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Téléchargement refusé : ${res.status}`);
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = 'modele-import-enseignants.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}
