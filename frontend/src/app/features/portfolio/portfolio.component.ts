import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { PortfolioApiService, PortfolioItem } from '../../core/services/portfolio-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';


import { AuthService } from '../../core/auth/auth.service';
@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './portfolio.component.html',
})
export class PortfolioComponent implements OnInit {
  private portfolioApi = inject(PortfolioApiService);
  readonly auth = inject(AuthService);
  private elevesApi = inject(ElevesApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  selectedEleveId = signal('');
  eleves = signal<Eleve[]>([]);
  items = signal<PortfolioItem[]>([]);
  uploading = signal(false);

  newTitre = signal('');
  selectedFile = signal<File | null>(null);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  ngOnInit(): void {
    this.loadEleves();
  }

  loadEleves(): void {
    this.loading.set(true);
    this.error.set(null);

    this.elevesApi
      .getEleves(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.eleves.set(data),
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  selectEleve(eleveId: string): void {
    this.selectedEleveId.set(eleveId);
    this.loadPortfolio();
  }

  loadPortfolio(): void {
    const id = this.selectedEleveId();
    if (!id) return;

    this.loading.set(true);
    this.error.set(null);

    this.portfolioApi
      .getByEleve(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.items.set(data),
        error: () => this.error.set('Impossible de charger le portfolio.'),
      });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
  }

  uploadFile(): void {
    const file = this.selectedFile();
    const eleveId = this.selectedEleveId();
    if (!file || !eleveId || !this.newTitre()) return;
    if (!confirm(`Ajouter "${this.newTitre()}" au portfolio ?`)) return;

    this.uploading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.portfolioApi
      .upload(eleveId, this.ecoleId, file, this.newTitre())
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Fichier uploadé avec succès.');
          this.newTitre.set('');
          this.selectedFile.set(null);
          this.loadPortfolio();
        },
        error: () => this.error.set("Impossible d'uploader le fichier."),
      });
  }

  deleteItem(id: string): void {
    if (!confirm('Supprimer cet élément du portfolio ?')) return;
    this.portfolioApi.deleteItem(id).subscribe({
      next: () => this.items.update((items) => items.filter((i) => i._id !== id)),
      error: () => this.error.set("Impossible de supprimer l'élément."),
    });
  }
}
