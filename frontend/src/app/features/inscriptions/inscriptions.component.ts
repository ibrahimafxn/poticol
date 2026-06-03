import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { InscriptionsApiService } from '../../core/services/inscriptions-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';

import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { TranslationService } from '../../core/services/translation.service';
import { currentSchoolYear } from '../../shared/utils/school-year';
@Component({
  selector: 'app-inscriptions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inscriptions.component.html',
  styleUrl: './inscriptions.component.scss',
})
export class InscriptionsComponent implements OnInit {
  private inscriptionsApi = inject(InscriptionsApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);
  private elevesApi = inject(ElevesApiService);
  private sectionsApi = inject(SectionsApiService);
  readonly ts = inject(TranslationService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  eleves = signal<Eleve[]>([]);
  sections = signal<Section[]>([]);

  // Élèves groupés par section pour le récapitulatif
  elevesBySection = computed(() => {
    const map = new Map<string, { section: Section; eleves: Eleve[] }>();
    for (const s of this.sections()) {
      map.set(s._id, { section: s, eleves: [] });
    }
    for (const e of this.eleves().filter((e) => e.actif && e.sectionId)) {
      const entry = map.get(e.sectionId!);
      if (entry) entry.eleves.push(e);
    }
    return [...map.values()];
  });

  elevesNonInscrits = computed(() => this.eleves().filter((e) => e.actif && !e.sectionId));

  eleveId = signal('');
  sectionId = signal('');
  anneeScol = signal(currentSchoolYear());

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
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (data) => this.eleves.set(data),
      error: () => this.error.set('Impossible de charger la liste des élèves.'),
    });
  }

  loadSections(): void {
    this.sectionsApi.getByEcole(this.ecoleId).subscribe({
      next: (data) => this.sections.set(data),
      error: () => this.error.set('Impossible de charger les sections.'),
    });
  }

  async inscrire(): Promise<void> {
    if (!this.eleveId() || !this.sectionId() || !this.anneeScol()) return;
    const ok = await this.confirmSvc.confirm({
      title: "Inscrire l'élève",
      message: "Confirmer l'inscription de cet élève dans cette section ?",
    });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.inscriptionsApi
      .inscrire({
        eleveId: this.eleveId(),
        sectionId: this.sectionId(),
        anneeScol: this.anneeScol(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          const nomEleve = this.eleves().find((e) => e._id === this.eleveId());
          const nomSection = this.sections().find((s) => s._id === this.sectionId());
          this.success.set(
            `${nomEleve?.prenom} ${nomEleve?.nom} inscrit(e) en ${nomSection?.nom}.`,
          );
          this.eleveId.set('');
          this.sectionId.set('');
          this.loadEleves();
        },
        error: () => this.error.set("Impossible d'inscrire l'élève."),
      });
  }

  async changerSection(): Promise<void> {
    if (!this.changerEleveId() || !this.nouvelleSectionId()) return;
    const ok2 = await this.confirmSvc.confirm({
      title: 'Changer de section',
      message: 'Confirmer le changement de section pour cet élève ?',
    });
    if (!ok2) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.inscriptionsApi
      .changerSection({
        eleveId: this.changerEleveId(),
        nouvelleSectionId: this.nouvelleSectionId(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          const nomEleve = this.eleves().find((e) => e._id === this.changerEleveId());
          const nomSection = this.sections().find((s) => s._id === this.nouvelleSectionId());
          this.success.set(
            `${nomEleve?.prenom} ${nomEleve?.nom} transféré(e) en ${nomSection?.nom}.`,
          );
          this.changerEleveId.set('');
          this.nouvelleSectionId.set('');
          this.loadEleves();
        },
        error: () => this.error.set('Impossible de changer la section.'),
      });
  }
}
