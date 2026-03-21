import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { InscriptionsApiService } from '../../core/services/inscriptions-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';


import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
@Component({
  selector: 'app-inscriptions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inscriptions.component.html',
})
export class InscriptionsComponent implements OnInit {
  private inscriptionsApi = inject(InscriptionsApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);
  private elevesApi = inject(ElevesApiService);
  private sectionsApi = inject(SectionsApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  eleves = signal<Eleve[]>([]);
  sections = signal<Section[]>([]);

  eleveId = signal('');
  sectionId = signal('');
  anneeScol = signal('2025-2026');

  changerEleveId = signal('');
  nouvelleSectionId = signal('');

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  ngOnInit(): void {
    this.loadEleves();
    this.loadSections();
  }

  loadEleves(): void {
    this.elevesApi
      .getEleves(this.ecoleId)
      .subscribe({
        next: (data) => this.eleves.set(data),
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  loadSections(): void {
    this.sectionsApi
      .getByEcole(this.ecoleId)
      .subscribe({
        next: (data) => this.sections.set(data),
        error: () => this.error.set('Impossible de charger les sections.'),
      });
  }

  async inscrire(): Promise<void> {
    if (!this.eleveId() || !this.sectionId() || !this.anneeScol()) return;
    const ok = await this.confirmSvc.confirm({ title: 'Inscrire l\'élève', message: 'Confirmer l\'inscription de cet élève dans cette section ?' });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.inscriptionsApi
      .inscrire({ eleveId: this.eleveId(), sectionId: this.sectionId(), anneeScol: this.anneeScol() })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Élève inscrit avec succès.');
          this.eleveId.set('');
          this.sectionId.set('');
        },
        error: () => this.error.set("Impossible d'inscrire l'élève."),
      });
  }

  async changerSection(): Promise<void> {
    if (!this.changerEleveId() || !this.nouvelleSectionId()) return;
    const ok2 = await this.confirmSvc.confirm({ title: 'Changer de section', message: 'Confirmer le changement de section pour cet élève ?' });
    if (!ok2) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.inscriptionsApi
      .changerSection({ eleveId: this.changerEleveId(), nouvelleSectionId: this.nouvelleSectionId() })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Section changée avec succès.');
          this.changerEleveId.set('');
          this.nouvelleSectionId.set('');
        },
        error: () => this.error.set('Impossible de changer la section.'),
      });
  }
}
