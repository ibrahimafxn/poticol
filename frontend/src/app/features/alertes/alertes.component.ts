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
 * réseau, filtrables par sévérité et catégorie.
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

  filtreSeverite  = signal<Severite | 'tous'>('tous');
  filtreCategorie = signal<CategorieAnomalie | 'tous'>('tous');

  anomaliesFiltrees = computed<Anomalie[]>(() => {
    const r = this.rapport();
    if (!r) return [];
    const sev = this.filtreSeverite();
    const cat = this.filtreCategorie();
    return r.anomalies.filter(
      (a) => (sev === 'tous' || a.severite === sev)
          && (cat === 'tous' || a.categorie === cat),
    );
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

  severiteIcone(s: Severite): string {
    return s === 'critique' ? '🔴' : s === 'avertissement' ? '🟠' : '🔵';
  }

  severiteLabel(s: Severite): string {
    return s === 'critique' ? 'Critique' : s === 'avertissement' ? 'Avertissement' : 'Information';
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
  }
}
