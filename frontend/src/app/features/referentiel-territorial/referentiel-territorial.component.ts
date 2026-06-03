import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  Drena,
  DrenaAvecIepps,
  Iepp,
  ReferentielTerritorialApiService,
} from '../../core/services/referentiel-territorial-api.service';

/**
 * Gestion du référentiel territorial MENA → DRENA → IEPP.
 * Réservé au SUPER_ADMIN (concepteur).
 */
@Component({
  selector: 'app-referentiel-territorial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './referentiel-territorial.component.html',
  styleUrls: ['./referentiel-territorial.component.scss'],
})
export class ReferentielTerritorialComponent implements OnInit {
  private api = inject(ReferentielTerritorialApiService);

  arborescence = signal<DrenaAvecIepps[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  /** DRENA dépliée dans l'accordéon. */
  drenaOuverte = signal<string | null>(null);

  // Formulaire nouvelle DRENA
  showDrenaForm = signal(false);
  drenaCode = signal('');
  drenaNom = signal('');
  drenaVille = signal('');
  drenaTerritoire = signal('');

  // Formulaire nouvel IEPP (rattaché à la DRENA ouverte)
  showIeppForm = signal<string | null>(null); // _id de la DRENA cible
  ieppCode = signal('');
  ieppNom = signal('');

  saving = signal(false);

  totalIepp = computed(() => this.arborescence().reduce((s, d) => s + d.iepps.length, 0));

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getArborescence()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (a) => this.arborescence.set(a),
        error: (err) =>
          this.error.set(err?.error?.message ?? 'Chargement du référentiel impossible.'),
      });
  }

  toggleDrena(id: string): void {
    this.drenaOuverte.set(this.drenaOuverte() === id ? null : id);
  }

  // ── DRENA ──────────────────────────────────────────────────────────────────
  creerDrena(): void {
    const code = this.drenaCode().trim();
    const nom = this.drenaNom().trim();
    if (!code || !nom) {
      this.error.set('Code et nom de la DRENA obligatoires.');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api
      .createDrena({
        code,
        nom,
        villeSiege: this.drenaVille().trim() || null,
        territoireAdministratif: this.drenaTerritoire().trim() || null,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.success.set(`DRENA « ${nom} » créée.`);
          this.drenaCode.set('');
          this.drenaNom.set('');
          this.drenaVille.set('');
          this.drenaTerritoire.set('');
          this.showDrenaForm.set(false);
          this.charger();
        },
        error: (err) => this.error.set(err?.error?.message ?? 'Création de la DRENA impossible.'),
      });
  }

  supprimerDrena(d: Drena): void {
    if (!confirm(`Supprimer la DRENA « ${d.nom} » ?`)) return;
    this.api.deleteDrena(d._id).subscribe({
      next: () => {
        this.success.set('DRENA supprimée.');
        this.charger();
      },
      error: (err) => this.error.set(err?.error?.message ?? 'Suppression impossible.'),
    });
  }

  // ── IEPP ───────────────────────────────────────────────────────────────────
  ouvrirIeppForm(drenaId: string): void {
    this.showIeppForm.set(drenaId);
    this.ieppCode.set('');
    this.ieppNom.set('');
  }

  creerIepp(drenaId: string): void {
    const code = this.ieppCode().trim();
    const nom = this.ieppNom().trim();
    if (!code || !nom) {
      this.error.set("Code et nom de l'IEPP obligatoires.");
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api
      .createIepp({ code, nom, drenaId })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.success.set(`IEPP « ${nom} » créé.`);
          this.showIeppForm.set(null);
          this.charger();
        },
        error: (err) => this.error.set(err?.error?.message ?? "Création de l'IEPP impossible."),
      });
  }

  supprimerIepp(i: Iepp): void {
    if (!confirm(`Supprimer l'IEPP « ${i.nom} » ?`)) return;
    this.api.deleteIepp(i._id).subscribe({
      next: () => {
        this.success.set('IEPP supprimé.');
        this.charger();
      },
      error: (err) => this.error.set(err?.error?.message ?? 'Suppression impossible.'),
    });
  }
}
