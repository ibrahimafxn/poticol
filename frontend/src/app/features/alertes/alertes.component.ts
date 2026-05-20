import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  Anomalie,
  AlertingApiService,
  CategorieAnomalie,
  RapportAnomalies,
  Severite,
  StatutTraitement,
} from '../../core/services/alerting-api.service';
import { currentSchoolYear } from '../../shared/utils/school-year';

const CATEGORIE_LABEL: Record<CategorieAnomalie, string> = {
  saas:        'Cycle de vie & onboarding',
  pedagogique: 'Performance pédagogique',
  couverture:  'Couverture territoriale',
  financier:   'Recouvrement financier',
};

/**
 * Centre de veille — affiche les anomalies détectées sur l'ensemble du
 * réseau, filtrables par sévérité et catégorie, avec suivi du traitement
 * (acquittement, résolution, mise en sourdine).
 */
@Component({
  selector: 'app-alertes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alertes.component.html',
  styleUrls: ['./alertes.component.scss'],
})
export class AlertesComponent implements OnInit {
  private api = inject(AlertingApiService);

  readonly categorieLabel = CATEGORIE_LABEL;

  anneeScol = signal(currentSchoolYear());
  rapport   = signal<RapportAnomalies | null>(null);
  loading   = signal(false);
  error     = signal<string | null>(null);
  busyId    = signal<string | null>(null);

  filtreSeverite  = signal<Severite | 'tous'>('tous');
  filtreCategorie = signal<CategorieAnomalie | 'tous'>('tous');
  /** Masque les anomalies résolues / ignorées (les acquittées restent). */
  masquerTraitees = signal(true);

  anomaliesFiltrees = computed<Anomalie[]>(() => {
    const r = this.rapport();
    if (!r) return [];
    const sev = this.filtreSeverite();
    const cat = this.filtreCategorie();
    const masquer = this.masquerTraitees();
    return r.anomalies.filter((a) => {
      if (sev !== 'tous' && a.severite !== sev) return false;
      if (cat !== 'tous' && a.categorie !== cat) return false;
      if (masquer && (a.traitement?.statut === 'resolue' || a.traitement?.statut === 'ignoree')) {
        return false;
      }
      return true;
    });
  });

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getAnomalies(this.anneeScol())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (r) => this.rapport.set(r),
        error: (err) => {
          this.error.set(err?.error?.message ?? 'Impossible de charger les anomalies.');
          this.rapport.set(null);
        },
      });
  }

  // ── Actions de traitement ──────────────────────────────────────────────────
  traiter(a: Anomalie, statut: StatutTraitement): void {
    let note: string | undefined;
    if (statut === 'resolue') {
      note = window.prompt('Note de résolution (facultatif) :') ?? undefined;
    }
    this.busyId.set(a.id);
    this.api.traiter(a.id, statut, a.description, note)
      .pipe(finalize(() => this.busyId.set(null)))
      .subscribe({
        next: () => this.charger(),
        error: (err) => this.error.set(err?.error?.message ?? 'Action impossible.'),
      });
  }

  reouvrir(a: Anomalie): void {
    this.busyId.set(a.id);
    this.api.reouvrir(a.id)
      .pipe(finalize(() => this.busyId.set(null)))
      .subscribe({
        next: () => this.charger(),
        error: (err) => this.error.set(err?.error?.message ?? 'Réouverture impossible.'),
      });
  }

  // ── Helpers d'affichage ────────────────────────────────────────────────────
  severiteIcone(s: Severite): string {
    return s === 'critique' ? '🔴' : s === 'avertissement' ? '🟠' : '🔵';
  }

  severiteLabel(s: Severite): string {
    return s === 'critique' ? 'Critique' : s === 'avertissement' ? 'Avertissement' : 'Information';
  }

  statutLabel(s: StatutTraitement): string {
    return s === 'acquittee' ? 'Acquittée' : s === 'resolue' ? 'Résolue' : 'Ignorée';
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
  }

  formatDateCourte(iso: string): string {
    return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
