import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';


@Component({
  selector: 'app-sections',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sections.component.html',
})
export class SectionsComponent implements OnInit {
  private sectionsApi = inject(SectionsApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  sections = signal<Section[]>([]);
  showForm = signal(false);

  nom = signal('');
  niveau = signal<'PS' | 'MS' | 'GS' | 'TPS'>('PS');
  anneeScol = signal('2025-2026');
  capacite = signal(25);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  readonly niveauOptions: Array<'PS' | 'MS' | 'GS' | 'TPS'> = ['TPS', 'PS', 'MS', 'GS'];

  ngOnInit(): void {
    this.loadSections();
  }

  loadSections(): void {
    this.loading.set(true);
    this.error.set(null);

    this.sectionsApi
      .getByEcole(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.sections.set(data),
        error: () => this.error.set('Impossible de charger les sections.'),
      });
  }

  async createSection(): Promise<void> {
    if (!this.nom()) return;
    const ok = await this.confirmSvc.confirm({
      title: 'Créer une section',
      message: `Créer la section "${this.nom()}" (${this.niveau()}) ?`,
    });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.sectionsApi
      .create({
        ecoleId: this.ecoleId,
        nom: this.nom(),
        niveau: this.niveau(),
        capacite: this.capacite(),
        anneeScol: this.anneeScol(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Section créée.');
          this.nom.set('');
          this.showForm.set(false);
          this.loadSections();
        },
        error: () => this.error.set('Impossible de créer la section.'),
      });
  }

  async removeSection(id: string): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title: 'Supprimer la section',
      message: 'Supprimer définitivement cette section ?',
      confirmLabel: 'Supprimer',
      type: 'danger',
    });
    if (!ok) return;
    this.sectionsApi.remove(id).subscribe({
      next: () => this.sections.update((s) => s.filter((sec) => sec._id !== id)),
      error: () => this.error.set('Impossible de supprimer la section.'),
    });
  }
}
