import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  ConsolidationTerritoriale,
  PilotageTerritorialApiService,
} from '../../core/services/pilotage-territorial-api.service';
import { AuthService } from '../../core/auth/auth.service';

const CYCLE_LABEL: Record<string, string> = {
  maternelle: 'Préscolaire / Maternelle',
  maternelle_primaire: 'Maternelle + primaire',
  primaire:   'Primaire',
  college:    'Collège',
  lycee:      'Lycée',
};

@Component({
  selector: 'app-pilotage-territorial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pilotage-territorial.component.html',
  styleUrls: ['./pilotage-territorial.component.scss'],
})
export class PilotageTerritorialComponent implements OnInit {
  private api  = inject(PilotageTerritorialApiService);
  readonly auth = inject(AuthService);

  readonly cycleLabel = CYCLE_LABEL;

  typeEtablissementLabel(type: string): string {
    const labels: Record<string, string> = {
      prescolaire: 'Préscolaire',
      maternelle: 'Maternelle',
      maternelle_primaire: 'Maternelle + primaire',
      primaire: 'Primaire',
      college: 'Collège',
      lycee: 'Lycée',
      mixte: 'Mixte',
    };
    return labels[type] ?? type;
  }

  readonly isAdmin = computed(() => this.auth.hasRole('ADMIN') || this.auth.hasRole('SUPER_ADMIN'));
  readonly isIepp  = computed(() => this.auth.hasRole('SUPERVISEUR_IEPP'));
  readonly isDrena = computed(() => this.auth.hasRole('SUPERVISEUR_DRENA') || this.auth.hasRole('DREN'));

  /** Pour ADMIN : choix libre. Pour superviseur : verrouillé sur son scope. */
  modeScope = signal<'iepp' | 'drena'>('iepp');
  saisie    = signal('');

  iepps   = signal<string[]>([]);
  regions = signal<string[]>([]);

  consolidation = signal<ConsolidationTerritoriale | null>(null);
  loading = signal(false);
  error   = signal<string | null>(null);

  /** Pourcentage filles (parité — indicateur clé MENA-CI). */
  pctFilles = computed(() => {
    const c = this.consolidation();
    if (!c || c.totalEleves === 0) return 0;
    return Math.round((c.totalFilles / c.totalEleves) * 1000) / 10;
  });

  /** Ratio élèves / enseignant (indicateur encadrement). */
  ratioElevesParEnseignant = computed(() => {
    const c = this.consolidation();
    if (!c || c.totalEnseignants === 0) return null;
    return Math.round((c.totalEleves / c.totalEnseignants) * 10) / 10;
  });

  ngOnInit(): void {
    if (this.isAdmin()) {
      this.api.listIepps().subscribe({ next: (l) => this.iepps.set(l), error: () => {} });
      this.api.listRegions().subscribe({ next: (l) => this.regions.set(l), error: () => {} });
    } else if (this.isIepp()) {
      this.modeScope.set('iepp');
    } else if (this.isDrena()) {
      this.modeScope.set('drena');
    }
  }

  charger(): void {
    const val = this.saisie().trim();
    if (!val) {
      this.error.set('Veuillez préciser le code IEPP ou la région.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    const obs = this.modeScope() === 'iepp'
      ? this.api.getByIepp(val)
      : this.api.getByDrena(val);
    obs.pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (data) => this.consolidation.set(data),
      error: (err) => {
        const msg = err?.error?.message ?? 'Impossible de charger la vue consolidée.';
        this.error.set(msg);
        this.consolidation.set(null);
      },
    });
  }
}
